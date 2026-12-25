// Saves one hotel record to the LOCAL Supabase only, then its photos (photos.mjs): to a folder in
// Downloads, to the private local storage and to the local media library. It runs psql inside the local Supabase Docker
// container and uses a fixed local storage address, so it has no way to reach production.
// Usage, from the repository root:
//   node agents/hotel-collector/scripts/save-hotel.mjs <record.json> [--download | --check]
// --download only downloads the photos to Downloads, to look at before writing their alt text.
// --check validates the record without using the network, the database or Downloads.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { altTextProblem, folderProblem } from "./library.mjs";
import { downloadPhotos, savePhotos } from "./photos.mjs";

const CONTAINER = "supabase_db_norush"; // "supabase_db_" + project_id in supabase/config.toml
const RIGHTS = ["permission_given", "free_with_credit", "ask_hotel"];

const args = process.argv.slice(2);
const checkOnly = args.includes("--check");
const downloadOnly = args.includes("--download");
const file = args.find((a) => !a.startsWith("--"));
if (!file) fail("Give the path of a hotel record, e.g. records/hotel-name-place.json");

function fail(message) {
  console.error(message);
  process.exit(1);
}

const r = JSON.parse(readFileSync(file, "utf8"));
const problems = [];
const need = (ok, message) => ok || problems.push(message);
const text = (v, max) => typeof v === "string" && v.trim() !== "" && v.trim().length <= max;
const https = (v) => typeof v === "string" && v.startsWith("https://");
const day = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const list = (key) => {
  need(Array.isArray(r[key]), `${key} must be a list`);
  return Array.isArray(r[key]) ? r[key] : [];
};

// Name, location and description follow validateAccommodation in packages/domain.
need(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.id ?? ""), 'id must look like "hotel-name-place"');
need(text(r.name, 100), "name is required, at most 100 characters");
need(
  !folderProblem(r.short_name),
  `short_name is the hotel's everyday name, for its folder and credits. ${folderProblem(r.short_name)}`,
);
need(text(r.location?.city, 80), "location.city is required, at most 80 characters");
need(text(r.summary, 400), "summary is required, at most 400 characters");
need(day(r.checked_on), "checked_on must be a date like 2026-12-25");
for (const key of ["dining", "amenities", "notes"]) {
  need(r[key] == null || Array.isArray(r[key]), `${key} must be a list`);
}
list("rooms").forEach((x, i) => need(text(x.name, 200), `rooms[${i}].name is required`));
list("ratings").forEach((x, i) => {
  need(text(x.platform, 80), `ratings[${i}].platform is required`);
  need(
    typeof x.score === "number" && typeof x.out_of === "number" && x.score <= x.out_of,
    `ratings[${i}] needs a score no higher than out_of`,
  );
  need(https(x.url), `ratings[${i}].url must start with https://`);
  need(day(x.checked_on), `ratings[${i}].checked_on must be a date`);
});
for (const key of ["good", "bad"]) {
  list(key).forEach((x, i) =>
    need(text(x.point, 400) && Array.isArray(x.seen_on), `${key}[${i}] needs point and seen_on`),
  );
}
need(list("photos").length <= 10, "at most 10 photos");
list("photos").forEach((x, i) => {
  need(text(x.caption, 200), `photos[${i}].caption is required`);
  need(https(x.image_url) && https(x.source_page), `photos[${i}] needs https:// links`);
  need(text(x.credit, 200) && text(x.license, 200), `photos[${i}] needs credit and license`);
  need(x.license_url == null || https(x.license_url), `photos[${i}].license_url must be https://`);
  need(
    x.year_taken == null ||
      (Number.isInteger(x.year_taken) && x.year_taken >= 1800 && x.year_taken <= 2200),
    `photos[${i}].year_taken must be a year or null`,
  );
  // Written after looking at the downloaded picture, so --download does not ask for it.
  const altProblem = downloadOnly ? null : altTextProblem(x);
  need(!altProblem, `photos[${i}].alt_text: ${altProblem}`);
  need(RIGHTS.includes(x.rights), `photos[${i}].rights must be one of ${RIGHTS.join(", ")}`);
});
if (problems.length > 0)
  fail(`Not saved. Fix the record:\n- ${[...new Set(problems)].join("\n- ")}`);
if (checkOnly) {
  console.log(`${r.name}: the record is valid. Nothing was saved.`);
  process.exit(0);
}

if (downloadOnly) {
  const result = await downloadPhotos(r);
  console.log(`${r.name}: nothing was saved to the database.\nPhotos downloaded:`);
  console.log(result.files.join("\n") || "none");
  report(result);
  process.exit(0);
}

function report({ same, failed }) {
  if (same.length > 0)
    console.log(`Same picture as an earlier one, skipped:\n- ${same.join("\n- ")}`);
  if (failed.length > 0) fail(`Photos that failed:\n- ${failed.join("\n- ")}`);
}

const literal = `'${JSON.stringify(r).replaceAll("'", "''")}'`;
const sql = `
begin;
create temp table input on commit drop as select ${literal}::jsonb as r;
create temp table outcome (message text) on commit drop;
do $save$
declare
  v jsonb := (select r from input);
  v_id uuid;
  v_destination uuid;
  v_matches integer;
begin
  select accommodation_id into v_id from public.accommodation_research where record_id = v ->> 'id';
  if v_id is not null then
    -- A refresh: the place to stay keeps whatever was edited in the admin.
    insert into outcome values ('Refreshed the research. Name, location and description were left as they are.');
  else
    select count(*) into v_matches from public.accommodations a
    where lower(btrim(a.name)) = lower(btrim(v ->> 'name'));
    if v_matches > 1 then
      raise exception 'Several places to stay have this name. Rename or remove the extra ones first.';
    elsif v_matches = 1 then
      select a.id into v_id from public.accommodations a
      where lower(btrim(a.name)) = lower(btrim(v ->> 'name'));
      if exists (select 1 from public.accommodation_research where accommodation_id = v_id) then
        raise exception 'This place to stay already has research under another record id.';
      end if;
      insert into outcome values ('Added the research to the existing place to stay, which was not changed.');
    else
      select id into v_destination from public.destinations where slug = v ->> 'destination_slug';
      insert into public.accommodations (destination_id, name, location, description)
      values (v_destination, btrim(v ->> 'name'), btrim(v #>> '{location,city}'), btrim(v ->> 'summary'))
      returning id into v_id;
      insert into outcome values ('Created a new place to stay'
        || case when v_destination is null then ' without a destination.' else '.' end);
    end if;
  end if;

  insert into public.accommodation_research (accommodation_id, record_id, checked_on, record)
  values (v_id, v ->> 'id', (v ->> 'checked_on')::date, v)
  on conflict (accommodation_id) do update
    set checked_on = excluded.checked_on, record = excluded.record;
  insert into outcome values ('Open it at http://localhost:3001/accommodations/' || v_id);
end;
$save$;
select message from outcome;
commit;
`;

function runSql(input) {
  const run = spawnSync(
    "docker",
    ["exec", "-i", CONTAINER, "psql", "-U", "postgres", "-qAtX", "-v", "ON_ERROR_STOP=1"],
    { input, encoding: "utf8" },
  );
  if (run.error || run.status !== 0) throw new Error(run.error?.message ?? run.stderr.trim());
  return run.stdout.trim();
}

let accommodationId;
try {
  console.log(`${r.name}\n${runSql(sql)}`);
  accommodationId = runSql(
    `select accommodation_id from public.accommodation_research where record_id = '${r.id}';`,
  );
} catch (error) {
  fail(
    `Not saved. ${error.message}\n` +
      "Check that Docker is running and the local database is started: pnpm --filter @norush/database db:start",
  );
}

// The hotel is saved by now: a photo that fails is reported and does not undo anything.
const photos = await savePhotos(r, accommodationId, runSql);
console.log(`Photos saved: ${photos.saved.length} of ${r.photos.length}`);
if (r.photos.length > 0) console.log(`Folder: ${photos.folder}`);
console.log(`Added to the media library, in Hotels / ${r.short_name}: ${photos.added.length}`);
if (photos.kept.length > 0)
  console.log(`Added there before, left as they are now: ${photos.kept.length}`);
report(photos);
