// Saves one destination record to the LOCAL Supabase only: the destination as a draft, with all its
// page, search and AI content, and up to 15 free-licence photos in the media library, in a top-level
// folder named after the destination. It runs psql inside the local Supabase Docker container and
// uses the fixed local storage address (hotel-collector's helpers), so it cannot reach production.
// Usage, from the repository root:
//   node agents/destination-creator/scripts/save-destination.mjs <record.json> [--check | --download | --update]
// --check     validates the record without the network, the database or Downloads.
// --download  only downloads the photos to ~/Downloads/NoRush Destinations/<slug>/, to look at them
//             before writing their alt text.
// --update    allows saving over a destination that already exists (only after the user said so).
// --new-hero  with --update: also replaces the hero and share image chosen before (only when asked).
import { spawnSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { altTextProblem, folderProblem, toWebp } from "../../hotel-collector/scripts/library.mjs";
import {
  download,
  imageExtension,
  localStorage,
  serviceKey,
} from "../../hotel-collector/scripts/photos.mjs";

// library.mjs has registered the hook that lets Node import the domain package's TypeScript.
const { validateDestination } = await import("../../../packages/domain/src/content/destination.ts");
const { STORED_IMAGE, validateMediaDetails } =
  await import("../../../packages/domain/src/content/media.ts");

const CONTAINER = "supabase_db_norush"; // "supabase_db_" + project_id in supabase/config.toml
const EDITOR = "content@norush.test"; // the local seed CONTENT account; exists only locally
const BUCKET = "media";
const MAX_PHOTOS = 15;
const SEO_TITLE_MAX = 60;
const SEO_DESCRIPTION_MAX = 160;
// Free licences only. CC BY and CC BY-SA need the author, the licence and its link in the credit.
const LICENCES = [
  /^CC0( 1\.0)?$/,
  /^Public domain$/,
  /^CC BY( [1-4]\.0)?$/,
  /^CC BY-SA( [1-4]\.0)?$/,
  /^Unsplash License$/,
  /^Pexels License$/,
];
const SOURCES = ["Wikimedia Commons", "Unsplash", "Pexels", "Supplied by the owner"];

const args = process.argv.slice(2);
const checkOnly = args.includes("--check");
const downloadOnly = args.includes("--download");
const allowUpdate = args.includes("--update");
const newHero = args.includes("--new-hero");
const file = args.find((a) => !a.startsWith("--"));
if (!file) fail("Give the path of a destination record, e.g. records/ladakh.json");

function fail(message) {
  console.error(message);
  process.exit(1);
}

const r = JSON.parse(readFileSync(file, "utf8"));
const d = r.destination ?? {};
const problems = [];
const need = (ok, message) => ok || problems.push(message);
const text = (v, max) => typeof v === "string" && v.trim() !== "" && v.trim().length <= max;
const https = (v) => typeof v === "string" && v.startsWith("https://");
const day = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const rows = (v) => (Array.isArray(v) ? v : []);

// The page content, checked by the admin's own rules (validateDestination).
const input = {
  name: d.name ?? "",
  slug: d.slug ?? "",
  summary: d.summary ?? "",
  intro: d.intro ?? "",
  overview: rows(d.overview).join("\n\n"),
  pointOfView: d.point_of_view ?? "",
  pointOfViewPrinciples: rows(d.point_of_view_principles).join("\n"),
  whenToGoSummary: d.when_to_go_summary ?? "",
  heroMediaId: "",
  heroVideoId: "",
  shareMediaId: "",
  displayOrder: String(d.display_order ?? ""),
  seoTitle: d.seo_title ?? "",
  seoDescription: d.seo_description ?? "",
  lastReviewedAt: "",
  reviewedBy: "",
  qualities: rows(d.qualities).map((q) => ({ title: q.title ?? "", body: q.body ?? "" })),
  seasons: rows(d.seasons).map((s) => ({
    name: s.name ?? "",
    months: s.months ?? "",
    note: s.note ?? "",
    recommended: s.recommended ? "true" : "",
  })),
  places: rows(d.places).map((p) => ({
    name: p.name ?? "",
    suggested_stay: p.suggested_stay ?? "",
    description: p.description ?? "",
  })),
  faqs: rows(d.faqs).map((f) => ({ question: f.question ?? "", answer: f.answer ?? "" })),
  visa: {
    requirement: d.visa?.requirement ?? "",
    howToApply: d.visa?.how_to_apply ?? "",
    processingTime: d.visa?.processing_time ?? "",
    cost: d.visa?.cost ?? "",
    officialUrl: d.visa?.official_url ?? "",
    checkedAt: d.visa?.checked_at ?? "",
  },
  mustKnow: rows(d.must_know).map((m) => ({ topic: m.topic ?? "", body: m.body ?? "" })),
};
const valid = validateDestination(input);
if (!valid.ok)
  for (const [field, message] of Object.entries(valid.errors)) need(false, `${field}: ${message}`);

// What the page and search need, beyond what the admin insists on.
need(day(r.checked_on), "checked_on must be a date like 2026-12-25");
need(text(d.intro, 300), "intro is required (the hero line), at most 300 characters");
need(rows(d.overview).length >= 2, "overview needs at least 2 paragraphs");
need(rows(d.qualities).length >= 3, "qualities: at least 3 (What makes it special)");
need(rows(d.seasons).length >= 3, "seasons: at least 3");
need(
  rows(d.seasons).some((s) => s.recommended),
  "seasons: mark at least one as recommended",
);
need(rows(d.places).length >= 3, "places: at least 3 (Places worth time)");
need(rows(d.must_know).length >= 4, "must_know: at least 4 points");
need(rows(d.faqs).length >= 4, "faqs: at least 4");
need(text(d.when_to_go_summary, 400), "when_to_go_summary is required, at most 400 characters");
need(
  text(d.seo_title, SEO_TITLE_MAX),
  `seo_title is required, at most ${SEO_TITLE_MAX} characters`,
);
need(
  text(d.seo_description, SEO_DESCRIPTION_MAX),
  `seo_description is required, at most ${SEO_DESCRIPTION_MAX} characters`,
);
need(!folderProblem(d.name), `name is also the media library folder: ${folderProblem(d.name)}`);
need(
  Array.isArray(r.sources) && r.sources.every(https),
  "sources must be a list of https:// links",
);

const photos = rows(r.photos);
need(photos.length >= 1 && photos.length <= MAX_PHOTOS, `photos: 1 to ${MAX_PHOTOS}`);
photos.forEach((p, i) => {
  const at = `photos[${i}]`;
  need(text(p.caption, 200), `${at}.caption is required`);
  need(https(p.image_url) && https(p.source_page), `${at} needs https:// links`);
  need(text(p.credit, 120), `${at}.credit is required (the author), at most 120 characters`);
  need(SOURCES.includes(p.source), `${at}.source must be one of ${SOURCES.join(", ")}`);
  need(
    LICENCES.some((l) => l.test(p.license ?? "")),
    `${at}.license must be a free licence: CC0, Public domain, CC BY, CC BY-SA, Unsplash License or Pexels License`,
  );
  need(
    !/^CC BY/.test(p.license ?? "") || https(p.license_url),
    `${at}.license_url is required for ${p.license}`,
  );
  need(
    text(p.not_ai, 300),
    `${at}.not_ai: say why this is a real photograph (camera, date, category)`,
  );
  // Alt text is written after looking at the downloaded picture: --download and --check do not
  // ask for it until it is there.
  const skipAlt = downloadOnly || (checkOnly && !p.alt_text?.trim());
  const altProblem = skipAlt ? null : altTextProblem(p);
  need(!altProblem, `${at}.alt_text: ${altProblem}`);
  if (!skipAlt && !altProblem) {
    const details = validateMediaDetails({ altText: p.alt_text, credit: creditFor(p) });
    if (!details.ok) for (const m of Object.values(details.errors)) need(false, `${at}: ${m}`);
  }
});
const hero = r.hero_photo ?? 1;
need(
  Number.isInteger(hero) && hero >= 1 && hero <= photos.length,
  "hero_photo is the number of a photo, from 1",
);
const share = r.share_photo ?? hero;
need(
  Number.isInteger(share) && share >= 1 && share <= photos.length,
  "share_photo is the number of a photo, from 1",
);

if (problems.length > 0)
  fail(`Not saved. Fix the record:\n- ${[...new Set(problems)].join("\n- ")}`);
if (checkOnly) {
  console.log(`${d.name}: the record is valid. Nothing was saved.`);
  process.exit(0);
}

/** The credit names the author, the licence and where it came from. */
function creditFor(p) {
  const author = (p.credit ?? "").trim();
  if (p.source === "Supplied by the owner") return author;
  const via = p.source === "Wikimedia Commons" ? "via Wikimedia Commons" : `on ${p.source}`;
  return `${author}, ${(p.license ?? "").trim()}, ${via}`;
}

const folder = join(homedir(), "Downloads", "NoRush Destinations", d.slug);
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const slugOf = (caption) =>
  caption
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 40)
    .replace(/^-|-$/g, "") || "photo";

/** Downloads every photo not saved before; returns the files and what failed. */
async function fetchPhotos() {
  mkdirSync(folder, { recursive: true });
  const got = [];
  const failed = [];
  const seen = new Set();
  for (const [i, p] of photos.entries()) {
    const label = `${i + 1}. ${p.caption}`;
    if (p.media_id && !downloadOnly) continue;
    try {
      const bytes = await download(p.image_url);
      const ext = imageExtension(bytes);
      if (!ext) throw new Error("the file is not a JPEG, PNG, WebP or AVIF picture");
      const digest = hash(bytes);
      if (seen.has(digest)) throw new Error("the same picture as an earlier one");
      seen.add(digest);
      const path = join(folder, `${String(i + 1).padStart(2, "0")}-${slugOf(p.caption)}.${ext}`);
      writeFileSync(path, bytes);
      got.push({ i, label, bytes, path });
    } catch (error) {
      failed.push(
        `${label}: ${error.name === "TimeoutError" ? "it took too long" : error.message}`,
      );
    }
  }
  return { got, failed };
}

if (downloadOnly) {
  const { got, failed } = await fetchPhotos();
  console.log(`${d.name}: nothing was saved to the database.\nPhotos downloaded:`);
  console.log(got.map((g) => `${g.i + 1}. ${g.path}`).join("\n") || "none");
  if (failed.length > 0) fail(`Photos that failed:\n- ${failed.join("\n- ")}`);
  process.exit(0);
}

function runSql(sql) {
  const run = spawnSync(
    "docker",
    ["exec", "-i", CONTAINER, "psql", "-U", "postgres", "-qAtX", "-v", "ON_ERROR_STOP=1"],
    { input: sql, encoding: "utf8" },
  );
  if (run.error || run.status !== 0) throw new Error(run.error?.message ?? run.stderr.trim());
  return run.stdout.trim();
}
const literal = (value) => `'${String(value).replaceAll("'", "''")}'`;
const json = (value) => `${literal(JSON.stringify(value))}::jsonb`;

// 1. The destination: created as a draft, or (with --update) the existing one.
let destinationId;
let existing;
try {
  existing = runSql(
    `select id || '|' || coalesce(hero_media_id::text, '') || '|' || coalesce(share_media_id::text, '') || '|' || publish_status || '|' || display_order
     from public.destinations where slug = ${literal(d.slug)} or lower(name) = lower(${literal(d.name)}) limit 1;`,
  );
} catch (error) {
  fail(
    `Not saved. ${error.message}\nCheck that Docker is running and the local database is started: pnpm --filter @norush/database db:start`,
  );
}
if (existing && !allowUpdate) {
  fail(
    `${d.name} already exists in the local database (${existing.split("|")[3]}). Nothing was saved.\n` +
      "Ask the user before saving over it, then run again with --update.",
  );
}
const [oldId, oldHero, oldShare, , oldOrder] = existing ? existing.split("|") : [];
// A place photo chosen in the admin is kept for a place of the same name.
const oldPlacePhotos = new Map(
  oldId
    ? runSql(
        `select coalesce(string_agg(lower(name) || '|' || media_id::text, E'\\n'), '')
         from public.destination_places where destination_id = ${literal(oldId)} and media_id is not null;`,
      )
        .split("\n")
        .filter(Boolean)
        .map((line) => line.split("|"))
    : [],
);

const storage = localStorage(serviceKey());

// 2. The photos, before the content, so the hero and share image can point at them.
const { got, failed } = await fetchPhotos();
let folderId;
const added = [];
for (const g of got) {
  const p = photos[g.i];
  try {
    folderId ??= runSql(`
begin;
insert into public.media_folders (name, parent_id)
select ${literal(d.name.trim())}, null
where not exists (select 1 from public.media_folders
  where parent_id is null and lower(btrim(name)) = lower(${literal(d.name.trim())}));
select id from public.media_folders
where parent_id is null and lower(btrim(name)) = lower(${literal(d.name.trim())}) limit 1;
commit;
`);
    const image = await toWebp(g.bytes);
    const path = `${new Date().getUTCFullYear()}/${randomUUID()}.${STORED_IMAGE.extension}`;
    await storage.upload(BUCKET, path, STORED_IMAGE.type, image.data);
    try {
      p.media_id = runSql(`
insert into public.media_assets (kind, folder_id, storage_path, alt_text, credit, width, height)
values ('image', ${literal(folderId)}, ${literal(path)}, ${literal(p.alt_text.trim())},
  ${literal(creditFor(p))}, ${image.width}, ${image.height})
returning id;
`);
    } catch (error) {
      await storage.remove(BUCKET, path); // nothing refers to the file stored a moment ago
      throw error;
    }
    added.push(g.label);
    // Written back at once, so running again never adds the same picture twice.
    writeFileSync(file, `${JSON.stringify(r, null, 2)}\n`);
  } catch (error) {
    failed.push(`${g.label}: not added to the media library: ${error.message}`);
  }
}

// A photo saved on an earlier run but deleted in the admin since stays deleted.
const ids = photos.map((p) => p.media_id).filter(Boolean);
const present = new Set(
  ids.length > 0
    ? runSql(
        `select id from public.media_assets where id in (${ids.map(literal).join(",")});`,
      ).split("\n")
    : [],
);
const mediaOf = (n) => (present.has(photos[n - 1]?.media_id) ? photos[n - 1].media_id : "");

// 3. The content, through save_destination as the local content editor, exactly as the admin saves.
const v = valid.value;
try {
  const editor = runSql(`select id from auth.users where email = ${literal(EDITOR)};`);
  if (!editor) throw new Error(`the local ${EDITOR} account is missing (run the seed)`);
  const nextOrder = runSql(`select coalesce(max(display_order), 0) + 1 from public.destinations;`);
  destinationId = runSql(`
begin;
select set_config('request.jwt.claims', ${literal(JSON.stringify({ sub: editor, role: "authenticated" }))}, true);
create temp table saved (id uuid) on commit drop;
${
  oldId
    ? `insert into saved values (${literal(oldId)});`
    : `with created as (insert into public.destinations (name, slug, summary, publish_status, display_order)
         values (${literal(v.name)}, ${literal(v.slug)}, ${literal(v.summary)}, 'draft', ${nextOrder}) returning id)
       insert into saved select id from created;`
}
select public.save_destination(
  (select id from saved),
  ${json({
    name: v.name,
    slug: v.slug,
    summary: v.summary,
    intro: v.intro ?? "",
    overview: v.overview,
    point_of_view: v.pointOfView ?? "",
    point_of_view_principles: v.pointOfViewPrinciples,
    when_to_go_summary: v.whenToGoSummary ?? "",
    // An existing hero or share image chosen in the admin is kept.
    hero_media_id: (!newHero && oldHero) || mediaOf(hero) || oldHero || "",
    hero_video_id: "",
    share_media_id: (!newHero && oldShare) || mediaOf(share) || oldShare || "",
    display_order: Number(oldId ? oldOrder : nextOrder),
    seo_title: v.seoTitle ?? "",
    seo_description: v.seoDescription ?? "",
    last_reviewed_at: "",
    reviewed_by: "",
    visa_requirement: v.visa.requirement ?? "",
    visa_how_to_apply: v.visa.howToApply ?? "",
    visa_processing_time: v.visa.processingTime ?? "",
    visa_cost: v.visa.cost ?? "",
    visa_official_url: v.visa.officialUrl ?? "",
    visa_checked_at: v.visa.checkedAt ?? "",
  })},
  ${json(v.qualities)},
  ${json(v.seasons)},
  ${json(
    v.places.map((p) => ({
      name: p.name,
      suggested_stay: p.suggestedStay,
      description: p.description,
      media_id: oldPlacePhotos.get(p.name.toLowerCase()) ?? "",
    })),
  )},
  ${json(v.faqs)},
  ${json(v.mustKnow)}
);
select id from saved;
commit;
`)
    .split("\n")
    .at(-1);
} catch (error) {
  fail(`The photos were added, but the destination was not saved. ${error.message}`);
}

console.log(
  `${d.name}: ${oldId ? "updated (it stays as it was published or drafted)" : "created as a draft"}.`,
);
console.log(`Open it at http://localhost:3001/destinations/${destinationId}`);
console.log(`Photos added to the media library, in ${d.name}: ${added.length}`);
const before = photos.filter((p) => present.has(p.media_id)).length - added.length;
if (before > 0) console.log(`Added on an earlier run, left as they are: ${before}`);
console.log(`Downloads: ${folder}`);
if (failed.length > 0) fail(`Photos that failed:\n- ${failed.join("\n- ")}`);
