// Media application service: chosen files and details → domain validation → repository.
// Uploading one file takes three steps: startUpload returns a signed URL, the browser puts the
// file there (under incoming/), and finishUpload stores it. Images are converted to WebP here;
// videos are kept as uploaded (editors compress them first).
import sharp from "sharp";
import {
  MAX_IMAGE_BYTES,
  STORED_IMAGE,
  validateMediaDetails,
  validateMediaFile,
  validateMediaFolder,
  validateMediaUpload,
  type MediaFileInput,
  type MediaUploadInput,
} from "@norush/domain";
import {
  createIncomingUpload,
  createMediaFolder,
  deleteMedia,
  deleteMediaFolder,
  discardIncoming,
  getMediaForEdit,
  isIncomingPath,
  listMediaFolders,
  listMediaPickerItems,
  readIncoming,
  renameMediaFolder,
  storeMedia,
  updateMediaDetails,
  type MediaFile,
  type NoRushClient,
} from "@norush/database";
import type { MediaLibrary } from "./media-library";
import { invalid, repositoryFailure, text, type FormState } from "./forms";
import { requirePermission } from "./staff";
import { staffDb } from "./supabase";

export type StartedUpload = FormState & { path?: string; signedUrl?: string };

/** Checks a file before the browser uploads it, and returns where to put it. */
export async function startUpload(file: MediaFileInput): Promise<StartedUpload> {
  await requirePermission("content.edit");
  const result = validateMediaFile(file);
  if (!result.ok) return invalid(result.errors);
  try {
    return { ok: true, ...(await createIncomingUpload(await staffDb(), result.value.extension)) };
  } catch (error) {
    return repositoryFailure(error);
  }
}

export type FinishUploadInput = MediaFileInput &
  Omit<MediaUploadInput, "kind"> & {
    /** Path returned by startUpload. */
    path: string;
  };

/** Stores an uploaded file with its details; returns the new media id on success. */
export async function finishUpload(input: FinishUploadInput): Promise<FormState & { id?: string }> {
  await requirePermission("content.edit");
  const db = await staffDb();
  const file = validateMediaFile(input);
  const details = file.ok ? validateMediaUpload({ ...input, kind: file.value.kind }) : file;
  if (!file.ok || !details.ok || !isIncomingPath(input.path)) {
    await discardIncoming(db, input.path);
    return invalid(details.ok ? {} : details.errors);
  }
  try {
    let stored: MediaFile = { incomingPath: input.path, extension: file.value.extension };
    let media = details.value;
    if (file.value.kind === "image") {
      const original = await readIncoming(db, input.path);
      const image = original.byteLength <= MAX_IMAGE_BYTES ? await toWebp(original) : undefined;
      if (!image) {
        await discardIncoming(db, input.path);
        return invalid({ file: "This file could not be read as an image of 10 MB or less." });
      }
      stored = { content: image.data, contentType: STORED_IMAGE.type, extension: "webp" };
      media = { ...media, width: image.width, height: image.height };
    }
    const id = await storeMedia(db, stored, media);
    if ("content" in stored) await discardIncoming(db, input.path);
    return { ok: true, message: "Uploaded.", id };
  } catch (error) {
    await discardIncoming(db, input.path);
    return repositoryFailure(error);
  }
}

/**
 * Converts an image to WebP: turned upright from its camera orientation, longest side capped, and
 * metadata (including location) dropped. Returns undefined if it is not a readable image.
 */
async function toWebp(original: ArrayBuffer) {
  try {
    const { data, info } = await sharp(Buffer.from(original))
      .rotate()
      .resize({
        width: STORED_IMAGE.maxEdge,
        height: STORED_IMAGE.maxEdge,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: STORED_IMAGE.quality })
      .toBuffer({ resolveWithObject: true });
    return { data: new Uint8Array(data), width: info.width, height: info.height };
  } catch {
    return undefined;
  }
}

export async function saveMediaDetails(id: string, fd: FormData): Promise<FormState> {
  await requirePermission("content.edit");
  const result = validateMediaDetails({
    altText: text(fd, "altText"),
    credit: text(fd, "credit"),
    folderId: text(fd, "folderId"),
  });
  if (!result.ok) return invalid(result.errors);
  try {
    await updateMediaDetails(await staffDb(), id, result.value);
  } catch (error) {
    return repositoryFailure(error);
  }
  return { ok: true, message: "Saved." };
}

/** Deletes an image or video only when nothing uses it. */
export async function removeMedia(id: string): Promise<FormState> {
  await requirePermission("content.edit");
  const db = await staffDb();
  const media = await getMediaForEdit(db, id);
  if (!media) return { ok: true };
  if (media.uses.length > 0)
    return { message: "Choose another file where this one is used first." };
  try {
    await deleteMedia(db, id);
  } catch (error) {
    return repositoryFailure(error);
  }
  return { ok: true };
}

/** Folders and files for the media picker; previews resolved for the admin. */
export async function getMediaLibrary(db: NoRushClient): Promise<MediaLibrary> {
  const [folders, items] = await Promise.all([listMediaFolders(db), listMediaPickerItems(db)]);
  return {
    folders,
    items: items.map((item) => ({ ...item, src: item.src && previewSrc(item.src) })),
  };
}

// ── Folders ──────────────────────────────────────────────────────────────────

export async function createFolder(fd: FormData): Promise<FormState & { id?: string }> {
  await requirePermission("content.edit");
  const result = validateMediaFolder({ name: text(fd, "name"), parentId: text(fd, "parentId") });
  if (!result.ok) return invalid(result.errors);
  try {
    return {
      ok: true,
      message: "Folder created.",
      id: await createMediaFolder(await staffDb(), result.value),
    };
  } catch (error) {
    return repositoryFailure(error);
  }
}

export async function renameFolder(id: string, fd: FormData): Promise<FormState> {
  await requirePermission("content.edit");
  const result = validateMediaFolder({ name: text(fd, "name"), parentId: "" });
  if (!result.ok) return invalid(result.errors);
  try {
    await renameMediaFolder(await staffDb(), id, result.value.name);
  } catch (error) {
    return repositoryFailure(error);
  }
  return { ok: true, message: "Renamed." };
}

/** Deletes a folder only when it is empty (the database refuses otherwise). */
export async function removeFolder(id: string): Promise<FormState> {
  await requirePermission("content.edit");
  try {
    await deleteMediaFolder(await staffDb(), id);
  } catch (error) {
    return repositoryFailure(error);
  }
  return { ok: true };
}

/** Bundled images (paths like /mock/…) live on the public website, not in the admin. */
export function previewSrc(src: string): string {
  if (!src.startsWith("/")) return src;
  const website = (process.env.NEXT_PUBLIC_WEBSITE_URL ?? "http://localhost:3000").replace(
    /\/+$/,
    "",
  );
  return `${website}${src}`;
}
