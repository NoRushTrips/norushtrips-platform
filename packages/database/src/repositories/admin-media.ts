// Media library for the admin (staff sessions). Files go to the public "media" bucket; each file
// has a media_assets row with its alt text. Storage and table policies limit writes to content
// editors (ADR-013). Browsers upload straight to Storage under incoming/ with a signed URL (a
// file never passes through the admin's server functions, which cap request size); the admin then
// stores the final file and records it.
import type {
  MediaKind,
  ValidMediaDetails,
  ValidMediaFolder,
  ValidMediaUpload,
} from "@norush/domain";
import type { NoRushClient } from "../client";
import { MEDIA_BUCKET, toImage } from "../media";
import { RepositoryError, toRepositoryError } from "./errors";

// Web Crypto is available in every runtime we deploy to (Node 20+, edge); typed here because this
// package compiles against plain ES2022 without DOM or Node types.
declare const crypto: { randomUUID(): string };

const fail = (action: string, error: Parameters<typeof toRepositoryError>[1]) =>
  toRepositoryError(action, error, "file");

/** Where an image is used, e.g. { kind: "Tour", title: "Japan, Unhurried", href: "/tours/…" }. */
export type MediaUse = { kind: string; title: string; href: string };

export type AdminMediaItem = {
  id: string;
  kind: MediaKind;
  src: string | null;
  altText: string;
  credit: string | null;
  width: number | null;
  height: number | null;
  /** True for files in Storage; false for bundled or external images. */
  uploaded: boolean;
  /** Folder in the library; null = top level. */
  folderId: string | null;
  createdAt: string;
  uses: MediaUse[];
};

const SELECT = `id, kind, folder_id, storage_path, external_url, alt_text, credit, width, height, created_at,
  tour_hero:tours!tours_hero_media_id_fkey(id, title),
  tour_hero_video:tours!tours_hero_video_id_fkey(id, title),
  tour_share:tours!tours_share_media_id_fkey(id, title),
  destination_hero:destinations!destinations_hero_media_id_fkey(id, name),
  destination_share:destinations!destinations_share_media_id_fkey(id, name),
  destination_hero_video:destinations!destinations_hero_video_id_fkey(id, name),
  experiences(id, title),
  accommodations(id, name),
  home_hero:site_settings!site_settings_home_hero_media_id_fkey(id),
  home_hero_video:site_settings!site_settings_home_hero_video_id_fkey(id),
  home_idea:site_settings!site_settings_home_idea_media_id_fkey(id),
  home_idea_moment1:site_settings!site_settings_home_idea_moment1_media_id_fkey(id),
  home_idea_moment2:site_settings!site_settings_home_idea_moment2_media_id_fkey(id),
  home_idea_moment3:site_settings!site_settings_home_idea_moment3_media_id_fkey(id)`;

type Row = {
  id: string;
  kind: MediaKind;
  folder_id: string | null;
  storage_path: string | null;
  external_url: string | null;
  alt_text: string;
  credit: string | null;
  width: number | null;
  height: number | null;
  created_at: string;
  tour_hero: { id: string; title: string }[];
  tour_hero_video: { id: string; title: string }[];
  tour_share: { id: string; title: string }[];
  destination_hero: { id: string; name: string }[];
  destination_share: { id: string; name: string }[];
  destination_hero_video: { id: string; name: string }[];
  experiences: { id: string; title: string }[];
  accommodations: { id: string; name: string }[];
  home_hero: unknown[];
  home_hero_video: unknown[];
  home_idea: unknown[];
  home_idea_moment1: unknown[];
  home_idea_moment2: unknown[];
  home_idea_moment3: unknown[];
};

function toItem(client: NoRushClient, row: Row): AdminMediaItem {
  const uses: MediaUse[] = [
    ...row.home_hero.map(() => ({ kind: "Homepage", title: "Hero image", href: "/homepage" })),
    ...row.home_hero_video.map(() => ({
      kind: "Homepage",
      title: "Hero video",
      href: "/homepage",
    })),
    ...row.home_idea.map(() => ({
      kind: "Homepage",
      title: "The NoRush Idea photo",
      href: "/homepage",
    })),
    ...[row.home_idea_moment1, row.home_idea_moment2, row.home_idea_moment3].flatMap((uses, i) =>
      uses.map(() => ({
        kind: "Homepage",
        title: `The NoRush Idea moment ${i + 1}`,
        href: "/homepage",
      })),
    ),
    ...row.tour_hero.map((t) => ({ kind: "Tour", title: t.title, href: `/tours/${t.id}` })),
    ...row.tour_share.map((t) => ({
      kind: "Tour (share)",
      title: t.title,
      href: `/tours/${t.id}`,
    })),
    ...row.tour_hero_video.map((t) => ({
      kind: "Tour (hero video)",
      title: t.title,
      href: `/tours/${t.id}`,
    })),
    ...row.destination_hero.map((d) => ({
      kind: "Destination",
      title: d.name,
      href: `/destinations/${d.id}`,
    })),
    ...row.destination_share.map((d) => ({
      kind: "Destination (share)",
      title: d.name,
      href: `/destinations/${d.id}`,
    })),
    ...row.destination_hero_video.map((d) => ({
      kind: "Destination (hero video)",
      title: d.name,
      href: `/destinations/${d.id}`,
    })),
    ...row.experiences.map((e) => ({
      kind: "Experience",
      title: e.title,
      href: `/experiences/${e.id}`,
    })),
    ...row.accommodations.map((a) => ({
      kind: "Place to stay",
      title: a.name,
      href: `/accommodations/${a.id}`,
    })),
  ];
  return {
    id: row.id,
    kind: row.kind,
    src: toImage(client, row)?.src ?? null,
    altText: row.alt_text,
    credit: row.credit,
    width: row.width,
    height: row.height,
    uploaded: row.storage_path !== null,
    folderId: row.folder_id,
    createdAt: row.created_at,
    uses,
  };
}

export async function listMediaForAdmin(client: NoRushClient): Promise<AdminMediaItem[]> {
  const { data, error } = await client
    .from("media_assets")
    .select(SELECT)
    .order("created_at", { ascending: false });
  if (error) throw fail("load media", error);
  return (data as unknown as Row[]).map((row) => toItem(client, row));
}

export async function getMediaForEdit(
  client: NoRushClient,
  id: string,
): Promise<AdminMediaItem | undefined> {
  const { data, error } = await client
    .from("media_assets")
    .select(SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error) throw fail("load the file", error);
  return data ? toItem(client, data as unknown as Row) : undefined;
}

const INCOMING = "incoming/";
const INCOMING_PATH = /^incoming\/[0-9a-f-]{36}\.[a-z0-9]+$/;

/** A one-time URL the browser uploads one file to, under incoming/ with a generated name. */
export async function createIncomingUpload(
  client: NoRushClient,
  extension: string,
): Promise<{ path: string; signedUrl: string }> {
  const path = `${INCOMING}${crypto.randomUUID()}.${extension}`;
  const { data, error } = await client.storage.from(MEDIA_BUCKET).createSignedUploadUrl(path);
  if (error) throw fail("prepare the upload", { message: error.message });
  return { path, signedUrl: data.signedUrl };
}

/** True for paths created by createIncomingUpload; anything else is never read or moved. */
export function isIncomingPath(path: string): boolean {
  return INCOMING_PATH.test(path);
}

export async function readIncoming(client: NoRushClient, path: string): Promise<ArrayBuffer> {
  if (!isIncomingPath(path)) throw fail("read the upload", { message: "Unexpected path" });
  const { data, error } = await client.storage.from(MEDIA_BUCKET).download(path);
  if (error) throw fail("read the upload", { message: error.message });
  return data.arrayBuffer();
}

export async function discardIncoming(client: NoRushClient, path: string): Promise<void> {
  if (isIncomingPath(path)) await client.storage.from(MEDIA_BUCKET).remove([path]);
}

/** The final file: new content to upload, or an incoming file to move into place as it is. */
export type MediaFile =
  | { content: ArrayBuffer | Uint8Array; contentType: string; extension: string }
  | { incomingPath: string; extension: string };

/**
 * Stores a file (year/uuid.ext, never the uploaded name) and records it. If recording fails, the
 * stored file is removed again.
 */
export async function storeMedia(
  client: NoRushClient,
  file: MediaFile,
  media: ValidMediaUpload,
): Promise<string> {
  const path = `${new Date().getUTCFullYear()}/${crypto.randomUUID()}.${file.extension}`;
  const bucket = client.storage.from(MEDIA_BUCKET);
  if ("incomingPath" in file) {
    if (!isIncomingPath(file.incomingPath))
      throw fail("store the file", { message: "Unexpected path" });
    const moved = await bucket.move(file.incomingPath, path);
    if (moved.error) throw fail("store the file", { message: moved.error.message });
  } else {
    const upload = await bucket.upload(path, file.content, {
      contentType: file.contentType,
      upsert: false,
    });
    if (upload.error) throw fail("store the file", { message: upload.error.message });
  }

  const { data, error } = await client
    .from("media_assets")
    .insert({
      kind: media.kind,
      folder_id: media.folderId,
      storage_path: path,
      alt_text: media.altText,
      credit: media.credit,
      width: media.width,
      height: media.height,
    })
    .select("id")
    .single();
  if (error) {
    await bucket.remove([path]);
    throw fail("record the file", error);
  }
  return data.id;
}

export async function updateMediaDetails(
  client: NoRushClient,
  id: string,
  details: ValidMediaDetails,
): Promise<void> {
  const { error } = await client
    .from("media_assets")
    .update({ alt_text: details.altText, credit: details.credit, folder_id: details.folderId })
    .eq("id", id);
  if (error) throw fail("save the details", error);
}

/** Deletes the record, then its file. Callers check it is unused first. */
export async function deleteMedia(client: NoRushClient, id: string): Promise<void> {
  const { data, error } = await client
    .from("media_assets")
    .delete()
    .eq("id", id)
    .select("storage_path")
    .maybeSingle();
  if (error) throw fail("delete the file", error);
  if (data?.storage_path) {
    const removed = await client.storage.from(MEDIA_BUCKET).remove([data.storage_path]);
    if (removed.error) throw fail("delete the stored file", { message: removed.error.message });
  }
}

// ── Folders ──────────────────────────────────────────────────────────────────

export type MediaFolder = { id: string; name: string; parentId: string | null };

const folderFail = (action: string, error: Parameters<typeof toRepositoryError>[1]) => {
  if (error.code === "23505")
    return new RepositoryError("There is already a folder with this name here.", "name");
  if (error.code === "23503")
    return new RepositoryError("Move or delete what is inside this folder first.");
  return toRepositoryError(action, error, "folder");
};

/** Every folder, by name; the tree is built from parentId. */
export async function listMediaFolders(client: NoRushClient): Promise<MediaFolder[]> {
  const { data, error } = await client
    .from("media_folders")
    .select("id, name, parent_id")
    .order("name");
  if (error) throw folderFail("load folders", error);
  return data.map((f) => ({ id: f.id, name: f.name, parentId: f.parent_id }));
}

export async function createMediaFolder(
  client: NoRushClient,
  folder: ValidMediaFolder,
): Promise<string> {
  const { data, error } = await client
    .from("media_folders")
    .insert({ name: folder.name, parent_id: folder.parentId })
    .select("id")
    .single();
  if (error) throw folderFail("create the folder", error);
  return data.id;
}

export async function renameMediaFolder(
  client: NoRushClient,
  id: string,
  name: string,
): Promise<void> {
  const { error } = await client.from("media_folders").update({ name }).eq("id", id);
  if (error) throw folderFail("rename the folder", error);
}

/** Deletes an empty folder; the database refuses one that still holds files or folders. */
export async function deleteMediaFolder(client: NoRushClient, id: string): Promise<void> {
  const { error } = await client.from("media_folders").delete().eq("id", id);
  if (error) throw folderFail("delete the folder", error);
}

// ── Picker ───────────────────────────────────────────────────────────────────

/** A file as the media picker shows it. */
export type MediaPickerItem = {
  id: string;
  kind: MediaKind;
  src: string | null;
  alt: string;
  folderId: string | null;
  uploaded: boolean;
};

/** Every image and video, newest first, for choosing on a tour, destination or other page. */
export async function listMediaPickerItems(client: NoRushClient): Promise<MediaPickerItem[]> {
  const { data, error } = await client
    .from("media_assets")
    .select("id, kind, folder_id, storage_path, external_url, alt_text")
    .order("created_at", { ascending: false });
  if (error) throw fail("load media", error);
  return data.map((m) => ({
    id: m.id,
    kind: m.kind,
    src: toImage(client, m)?.src ?? null,
    alt: m.alt_text,
    folderId: m.folder_id,
    uploaded: m.storage_path !== null,
  }));
}
