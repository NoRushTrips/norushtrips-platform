import type { NoRushClient } from "./client";

export const MEDIA_BUCKET = "media";

export type MediaRecord = {
  storage_path: string | null;
  external_url: string | null;
  alt_text: string;
};

export type Image = { src: string; alt: string };

/** Resolves a media record to a usable URL: Storage public URL or the external URL. */
export function toImage(client: NoRushClient, media: MediaRecord | null): Image | undefined {
  if (!media) return undefined;
  const src = media.storage_path
    ? client.storage.from(MEDIA_BUCKET).getPublicUrl(media.storage_path).data.publicUrl
    : media.external_url;
  return src ? { src, alt: media.alt_text } : undefined;
}
