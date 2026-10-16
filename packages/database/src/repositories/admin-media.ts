// Media library for the admin (staff sessions). Files go to the public "media" bucket; each file
// has a media_assets row with its alt text. Storage and table policies limit writes to content
// editors (ADR-013).
import type { ValidMediaDetails, ValidMediaUpload } from "@norush/domain";
import type { NoRushClient } from "../client";
import { MEDIA_BUCKET, toImage } from "../media";
import { toRepositoryError } from "./errors";

// Web Crypto is available in every runtime we deploy to (Node 20+, edge); typed here because this
// package compiles against plain ES2022 without DOM or Node types.
declare const crypto: { randomUUID(): string };

const fail = (action: string, error: Parameters<typeof toRepositoryError>[1]) =>
  toRepositoryError(action, error, "image");

/** Where an image is used, e.g. { kind: "Tour", title: "Japan, Unhurried", href: "/tours/…" }. */
export type MediaUse = { kind: string; title: string; href: string };

export type AdminMediaItem = {
  id: string;
  src: string | null;
  altText: string;
  credit: string | null;
  width: number | null;
  height: number | null;
  /** True for files in Storage; false for bundled or external images. */
  uploaded: boolean;
  createdAt: string;
  uses: MediaUse[];
};

const SELECT = `id, storage_path, external_url, alt_text, credit, width, height, created_at,
  tour_hero:tours!tours_hero_media_id_fkey(id, title),
  tour_share:tours!tours_share_media_id_fkey(id, title),
  destination_hero:destinations!destinations_hero_media_id_fkey(id, name),
  destination_share:destinations!destinations_share_media_id_fkey(id, name),
  experiences(id, title),
  accommodations(id, name)`;

type Row = {
  id: string;
  storage_path: string | null;
  external_url: string | null;
  alt_text: string;
  credit: string | null;
  width: number | null;
  height: number | null;
  created_at: string;
  tour_hero: { id: string; title: string }[];
  tour_share: { id: string; title: string }[];
  destination_hero: { id: string; name: string }[];
  destination_share: { id: string; name: string }[];
  experiences: { id: string; title: string }[];
  accommodations: { id: string; name: string }[];
};

function toItem(client: NoRushClient, row: Row): AdminMediaItem {
  const uses: MediaUse[] = [
    ...row.tour_hero.map((t) => ({ kind: "Tour", title: t.title, href: `/tours/${t.id}` })),
    ...row.tour_share.map((t) => ({
      kind: "Tour (share)",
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
    src: toImage(client, row)?.src ?? null,
    altText: row.alt_text,
    credit: row.credit,
    width: row.width,
    height: row.height,
    uploaded: row.storage_path !== null,
    createdAt: row.created_at,
    uses,
  };
}

export async function listMediaForAdmin(client: NoRushClient): Promise<AdminMediaItem[]> {
  const { data, error } = await client
    .from("media_assets")
    .select(SELECT)
    .order("created_at", { ascending: false });
  if (error) throw fail("load images", error);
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
  if (error) throw fail("load the image", error);
  return data ? toItem(client, data as unknown as Row) : undefined;
}

/**
 * Uploads a file and records it. The file name is generated (year/uuid.ext), never taken from the
 * upload. If recording fails, the uploaded file is removed again.
 */
export async function uploadMedia(
  client: NoRushClient,
  file: ArrayBuffer,
  media: ValidMediaUpload,
): Promise<string> {
  const path = `${new Date().getUTCFullYear()}/${crypto.randomUUID()}.${media.extension}`;
  const bucket = client.storage.from(MEDIA_BUCKET);
  const upload = await bucket.upload(path, file, { contentType: media.type, upsert: false });
  if (upload.error) throw fail("upload the image", { message: upload.error.message });

  const { data, error } = await client
    .from("media_assets")
    .insert({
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
    throw fail("record the image", error);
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
    .update({ alt_text: details.altText, credit: details.credit })
    .eq("id", id);
  if (error) throw fail("save the image details", error);
}

/** Deletes the record, then its file. Callers check the image is unused first. */
export async function deleteMedia(client: NoRushClient, id: string): Promise<void> {
  const { data, error } = await client
    .from("media_assets")
    .delete()
    .eq("id", id)
    .select("storage_path")
    .maybeSingle();
  if (error) throw fail("delete the image", error);
  if (data?.storage_path) {
    const removed = await client.storage.from(MEDIA_BUCKET).remove([data.storage_path]);
    if (removed.error) throw fail("delete the image file", { message: removed.error.message });
  }
}
