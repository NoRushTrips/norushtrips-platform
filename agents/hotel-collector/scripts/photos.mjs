// Downloads one hotel's photos to ~/Downloads/NoRush Hotels/<record id>/, saves the same files to the
// private "hotel-research" bucket of the LOCAL Supabase, with one accommodation_photos row each, and
// adds them to the media library (library.mjs). Used by save-hotel.mjs. Never deletes a file, a
// saved picture or a row.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { lookup } from "node:dns";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { get } from "node:https";
import { BlockList, isIP } from "node:net";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { addToLibrary, hotelFolder, wasAdded } from "./library.mjs";

const STORAGE = "http://127.0.0.1:54321/storage/v1"; // the local stack; never read from settings
const BUCKET = "hotel-research";
const MAX_BYTES = 20 * 1024 * 1024;
const MAX_REDIRECTS = 5;
const TIMEOUT_MS = 60_000;

const TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif" };

/** The real image type, from the file's first bytes. */
export function imageExtension(b) {
  const ascii = (from, to) => b.toString("latin1", from, to);
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (ascii(0, 8) === "\x89PNG\r\n\x1a\n") return "png";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  if (ascii(4, 8) === "ftyp" && /avi[fs]/.test(ascii(8, Math.min(b.readUInt32BE(0), 64))))
    return "avif";
  return null;
}

const blocked = new BlockList();
for (const [address, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["224.0.0.0", 3],
])
  blocked.addSubnet(address, prefix, "ipv4");
const publicV6 = new BlockList();
publicV6.addSubnet("2000::", 3, "ipv6");
const tunnelV6 = new BlockList(); // 6to4 and Teredo can carry a private IPv4 address
tunnelV6.addSubnet("2002::", 16, "ipv6");
tunnelV6.addSubnet("2001::", 32, "ipv6");

export function isPublicAddress(address) {
  const version = isIP(address);
  if (version === 4) return !blocked.check(address, "ipv4");
  return version === 6 && publicV6.check(address, "ipv6") && !tunnelV6.check(address, "ipv6");
}

/** Checks the address the connection really uses, so a name cannot point at this network. */
function publicLookup(hostname, options, callback) {
  lookup(hostname, { ...options, all: true }, (error, found) => {
    if (error) return callback(error);
    if (found.length === 0 || !found.every((a) => isPublicAddress(a.address)))
      return callback(new Error("the link points to a private address"));
    if (options.all) callback(null, found);
    else callback(null, found[0].address, found[0].family);
  });
}

export function checkUrl(value) {
  const url = new URL(value);
  if (url.protocol !== "https:") throw new Error("the link is not https");
  if (url.port !== "" || url.username || url.password) throw new Error("the link is not allowed");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host) && !isPublicAddress(host)) throw new Error("the link points to a private address");
  return url;
}

function request(url, signal) {
  return new Promise((resolve, reject) => {
    const headers = { "User-Agent": "hotel-photo-saver/1.0", Accept: "image/*" };
    get(url, { headers, signal, lookup: publicLookup }, (response) => {
      const { statusCode: status, headers: h } = response;
      if (status >= 300 && status < 400 && h.location) {
        response.destroy();
        return resolve({ redirect: new URL(h.location, url).href });
      }
      const stop = (message) => {
        response.destroy();
        reject(new Error(message));
      };
      if (status !== 200) return stop(`the site answered ${status}`);
      if (Number(h["content-length"]) > MAX_BYTES) return stop("the file is over 20 MB");
      const chunks = [];
      let size = 0;
      response.on("data", (chunk) => {
        size += chunk.length;
        if (size > MAX_BYTES) return stop("the file is over 20 MB");
        chunks.push(chunk);
      });
      response.on("end", () => resolve({ body: Buffer.concat(chunks) }));
      response.on("error", reject);
      response.on("aborted", () => reject(new Error("the download was cut off")));
    }).on("error", reject);
  });
}

/** Downloads one public https image, checking every redirect. Shared with destination-creator. */
export async function download(link) {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  let url = checkUrl(link);
  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    const result = await request(url, signal);
    if (result.body) return result.body;
    url = checkUrl(result.redirect);
  }
  throw new Error("too many redirects");
}

const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");

const slug = (caption) =>
  caption
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 40)
    .replace(/^-|-$/g, "") || "photo";

/** Saves into the folder, or returns the file that already holds these bytes. Never overwrites. */
function saveToFolder(folder, name, ext, bytes) {
  const digest = hash(bytes);
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith(`.${ext}`)) continue;
    if (hash(readFileSync(join(folder, entry.name))) === digest) return join(folder, entry.name);
  }
  for (let n = 1; n < 100; n++) {
    const path = join(folder, `${name}${n === 1 ? "" : `-${n}`}.${ext}`);
    try {
      writeFileSync(path, bytes, { flag: "wx" });
      return path;
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
    }
  }
  throw new Error("too many files with this name in the folder");
}

/** Width and height through macOS's own tool; null when it cannot tell. */
function dimensions(path) {
  const run = spawnSync("sips", ["-g", "pixelWidth", "-g", "pixelHeight", path], {
    encoding: "utf8",
  });
  const read = (key) => Number(run.stdout?.match(new RegExp(`${key}: (\\d+)`))?.[1]) || null;
  return { width: read("pixelWidth"), height: read("pixelHeight") };
}

/** The local stack's service key, read when needed. Never printed or stored. */
export function serviceKey() {
  const database = fileURLToPath(new URL("../../../packages/database/", import.meta.url));
  const run = spawnSync(join(database, "node_modules/.bin/supabase"), ["status", "-o", "json"], {
    cwd: database,
    encoding: "utf8",
  });
  try {
    const key = JSON.parse(run.stdout).SERVICE_ROLE_KEY;
    if (key) return key;
  } catch {
    // Reported below, without the command's output: it holds keys.
  }
  throw new Error("the local Supabase did not answer `supabase status`");
}

/** The local stack's file storage. */
export function localStorage(key) {
  const send = async (method, bucket, path, headers, body) => {
    const response = await fetch(`${STORAGE}/object/${bucket}/${path}`, {
      method,
      headers: { Authorization: `Bearer ${key}`, apikey: key, ...headers },
      body,
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`the local storage answered ${response.status}`);
  };
  return {
    upload: (bucket, path, type, bytes, overwrite = false) =>
      send("POST", bucket, path, { "Content-Type": type, "x-upsert": String(overwrite) }, bytes),
    remove: (bucket, path) => send("DELETE", bucket, path),
  };
}

const rowSql = (row) => `
begin;
create temp table input on commit drop as select '${JSON.stringify(row).replaceAll("'", "''")}'::jsonb as r;
-- The hotel moved a picture we already have to another address: keep the one row.
update public.accommodation_photos set source_url = (select r ->> 'source_url' from input)
where storage_path = (select r ->> 'storage_path' from input);
insert into public.accommodation_photos (accommodation_id, position, caption, source_url, source_page,
  credit, license, license_url, year_taken, rights, storage_path, content_type, width, height, bytes)
select p.accommodation_id, p.position, p.caption, p.source_url, p.source_page, p.credit, p.license,
  p.license_url, p.year_taken, p.rights, p.storage_path, p.content_type, p.width, p.height, p.bytes
from input, jsonb_populate_record(null::public.accommodation_photos, r) p
on conflict (accommodation_id, source_url) do update set
  position = excluded.position, caption = excluded.caption, source_page = excluded.source_page,
  credit = excluded.credit, license = excluded.license, license_url = excluded.license_url,
  year_taken = excluded.year_taken, rights = excluded.rights, storage_path = excluded.storage_path,
  content_type = excluded.content_type, width = excluded.width, height = excluded.height,
  bytes = excluded.bytes;
commit;
`;

const folderOf = (record) => join(homedir(), "Downloads", "NoRush Hotels", record.id);

/** Downloads each photo into the hotel's folder. `then` handles each file; failures are collected. */
async function eachPhoto(record, then) {
  const folder = folderOf(record);
  const same = [];
  const failed = [];
  if (record.photos.length > 0) mkdirSync(folder, { recursive: true });
  const seen = new Set();
  for (const [i, photo] of record.photos.entries()) {
    const label = `${i + 1}. ${photo.caption}`;
    try {
      const bytes = await download(photo.image_url);
      const ext = imageExtension(bytes);
      if (!ext) throw new Error("the file is not a JPEG, PNG, WebP or AVIF picture");
      const digest = hash(bytes);
      if (seen.has(digest)) {
        same.push(label);
        continue;
      }
      seen.add(digest);
      const name = `${String(i + 1).padStart(2, "0")}-${slug(photo.caption)}`;
      const file = saveToFolder(folder, name, ext, bytes);
      await then({ photo, position: i + 1, label, bytes, ext, digest, file });
    } catch (error) {
      const reason = error.name === "TimeoutError" ? "it took too long" : error.message;
      failed.push(`${label}: ${reason}`);
    }
  }
  return { folder, same, failed };
}

/** Only downloads, so that each picture can be looked at before its alt text is written. */
export async function downloadPhotos(record) {
  const files = [];
  const result = await eachPhoto(record, ({ position, file }) => {
    files.push(`${position}. ${file}`);
  });
  return { ...result, files };
}

/** Saves every photo it can. Returns what happened to each photo. */
export async function savePhotos(record, accommodationId, runSql) {
  const saved = [];
  const added = [];
  const kept = [];
  let storage;
  let folderId;
  const result = await eachPhoto(record, async (p) => {
    const { photo, label, bytes, ext } = p;
    try {
      storage ??= localStorage(serviceKey());
    } catch (error) {
      throw new Error(`downloaded, but not saved to the database: ${error.message}`);
    }
    const storagePath = `${accommodationId}/${p.digest}.${ext}`;
    // The name is the file's hash, so overwriting can only rewrite the same bytes.
    await storage.upload(BUCKET, storagePath, TYPES[ext], bytes, true);
    runSql(
      rowSql({
        accommodation_id: accommodationId,
        position: p.position,
        caption: photo.caption.trim(),
        source_url: photo.image_url,
        source_page: photo.source_page,
        credit: photo.credit.trim(),
        license: photo.license.trim(),
        license_url: photo.license_url ?? null,
        year_taken: photo.year_taken ?? null,
        rights: photo.rights,
        storage_path: storagePath,
        content_type: TYPES[ext],
        ...dimensions(p.file),
        bytes: bytes.length,
      }),
    );
    saved.push(label);

    if (wasAdded(storagePath, runSql)) {
      kept.push(label);
      return;
    }
    try {
      folderId ??= hotelFolder(record, accommodationId, runSql);
      await addToLibrary({ record, photo, bytes, storagePath, folderId, storage, runSql });
    } catch (error) {
      throw new Error(`saved, but not added to the media library: ${error.message}`);
    }
    added.push(label);
  });
  return { ...result, saved, added, kept };
}
