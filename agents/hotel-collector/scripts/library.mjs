// Adds a hotel's pictures to the media library of the LOCAL Supabase: Hotels / <hotel>, as WebP,
// with alt text and a credit. It uses the admin's own rules (packages/domain) and image tool
// (sharp). A picture is added once: what is edited, moved or deleted in the admin later is respected.
import { randomUUID } from "node:crypto";
import { createRequire, registerHooks } from "node:module";

// The domain package is TypeScript whose imports leave out the extension; Node needs it.
registerHooks({
  resolve(specifier, context, next) {
    try {
      return next(specifier, context);
    } catch (error) {
      if (!specifier.startsWith(".")) throw error;
      return next(`${specifier}.ts`, context);
    }
  },
});
const { STORED_IMAGE, validateMediaDetails, validateMediaFolder } =
  await import("../../../packages/domain/src/content/media.ts");

const PARENT_FOLDER = "Hotels";
const BUCKET = "media";

const literal = (value) => `'${String(value).replaceAll("'", "''")}'`;

/** The credit always names the hotel; a free licence also needs its author and licence. */
export function creditFor(record, photo) {
  const credit = photo.credit.trim();
  if (photo.rights === "free_with_credit")
    return `${credit}, ${photo.license.trim()}. ${record.short_name}`;
  return credit.toLowerCase().includes(record.short_name.toLowerCase())
    ? credit
    : `${credit}, ${record.short_name}`;
}

export function folderProblem(name) {
  const result = validateMediaFolder({ name: name ?? "", parentId: "" });
  return result.ok ? null : result.errors.name;
}

export function altTextProblem(photo) {
  const altText = typeof photo.alt_text === "string" ? photo.alt_text.trim() : "";
  const result = validateMediaDetails({ altText, credit: "" });
  if (!result.ok) return result.errors.altText;
  if (/^(an? |the )?(image|photo|photograph|picture) (of|showing)\b/i.test(altText))
    return 'Say what is visible, without "photo of".';
  if (altText.toLowerCase() === photo.caption?.trim().toLowerCase())
    return "Look at the picture and describe it; do not repeat the caption.";
  return null;
}

/** The hotel's folder in Hotels, matched by name ignoring case. Creates what is missing. */
export function hotelFolder(record, accommodationId, runSql) {
  const name = record.short_name.trim().replace(/\s+/g, " ");
  return runSql(`
begin;
insert into public.media_folders (name, parent_id) values (${literal(PARENT_FOLDER)}, null)
on conflict do nothing;
create temp table hotels on commit drop as select id from public.media_folders
where parent_id is null and lower(btrim(name)) = lower(${literal(PARENT_FOLDER)});
create temp table found on commit drop as
select id from (
  select f.id, 1 as choice, 0::bigint as pictures from public.media_folders f
  where f.parent_id = (select id from hotels) and lower(btrim(f.name)) = lower(${literal(name)})
  union all
  -- The folder was renamed in the admin: the one in Hotels that holds this hotel's pictures.
  select f.id, 2, count(*) from public.accommodation_photos p
  join public.media_assets m on m.id = p.media_id
  join public.media_folders f on f.id = m.folder_id
  where p.accommodation_id = ${literal(accommodationId)} and f.parent_id = (select id from hotels)
  group by f.id
) options order by choice, pictures desc limit 1;
insert into public.media_folders (name, parent_id)
select ${literal(name)}, (select id from hotels) where not exists (select 1 from found);
select id from found
union all
select id from public.media_folders
where parent_id = (select id from hotels) and lower(btrim(name)) = lower(${literal(name)})
limit 1;
commit;
`);
}

export function wasAdded(storagePath, runSql) {
  const added = runSql(
    `select media_added_at is not null from public.accommodation_photos where storage_path = ${literal(storagePath)};`,
  );
  return added === "t";
}

let sharp;

/** Same conversion as the admin: upright, longest side capped, metadata dropped. */
export async function toWebp(bytes) {
  sharp ??= createRequire(new URL("../../../apps/admin/package.json", import.meta.url))("sharp");
  const { data, info } = await sharp(bytes)
    .rotate()
    .resize({
      width: STORED_IMAGE.maxEdge,
      height: STORED_IMAGE.maxEdge,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: STORED_IMAGE.quality })
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

/** Stores one picture and links it to its research copy. `storage` talks to the local stack. */
export async function addToLibrary({
  record,
  photo,
  bytes,
  storagePath,
  folderId,
  storage,
  runSql,
}) {
  const image = await toWebp(bytes);
  const path = `${new Date().getUTCFullYear()}/${randomUUID()}.${STORED_IMAGE.extension}`;
  await storage.upload(BUCKET, path, STORED_IMAGE.type, image.data);
  try {
    runSql(`
begin;
with added as (
  insert into public.media_assets (kind, folder_id, storage_path, alt_text, credit, width, height)
  values ('image', ${literal(folderId)}, ${literal(path)}, ${literal(photo.alt_text.trim())},
    ${literal(creditFor(record, photo))}, ${image.width}, ${image.height})
  returning id
)
update public.accommodation_photos set media_id = (select id from added), media_added_at = now()
where storage_path = ${literal(storagePath)};
commit;
`);
  } catch (error) {
    await storage.remove(BUCKET, path); // the file stored a moment ago, which nothing refers to
    throw error;
  }
}
