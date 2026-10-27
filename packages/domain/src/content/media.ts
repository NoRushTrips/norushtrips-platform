// Media rules (blueprint §16, ADR-013): which files may be uploaded and what they must describe.
import { optional, parseWholeNumber, type FieldErrors, type Result } from "./validation";

export type MediaKind = "image" | "video";

/**
 * Images accepted for upload, by type and extension. Raster only: SVG can carry scripts. Every
 * uploaded image is stored as WebP.
 */
export const IMAGE_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
} as const;

/** Videos accepted for upload. Editors compress them before upload; they are stored as sent. */
export const VIDEO_TYPES = {
  "video/mp4": "mp4",
  "video/webm": "webm",
} as const;

export const ACCEPTED_MEDIA_TYPES = [...Object.keys(IMAGE_TYPES), ...Object.keys(VIDEO_TYPES)];

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
/** Supabase's per-file limit on the free plan. */
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
/** Files per upload batch. */
export const MAX_UPLOAD_FILES = 20;
export const MAX_ALT_TEXT = 200;
export const MAX_FOLDER_NAME = 60;

/** Stored images: format and limits for the WebP conversion. */
export const STORED_IMAGE = { type: "image/webp", extension: "webp", quality: 80, maxEdge: 2560 };

export type MediaFileInput = { type: string; size: number };
export type ValidMediaFile = { kind: MediaKind; type: string; extension: string };

export type MediaDetailsInput = { altText: string; credit: string; folderId?: string };
export type ValidMediaDetails = { altText: string; credit: string | null; folderId: string | null };

export type MediaUploadInput = MediaDetailsInput & {
  kind: MediaKind;
  /** Pixel size as measured by the browser; optional. */
  width: string;
  height: string;
};
export type ValidMediaUpload = ValidMediaDetails & {
  kind: MediaKind;
  width: number | null;
  height: number | null;
};

const isImageType = (t: string): t is keyof typeof IMAGE_TYPES => t in IMAGE_TYPES;
const isVideoType = (t: string): t is keyof typeof VIDEO_TYPES => t in VIDEO_TYPES;

/** Checks a chosen file's type and size; errors are reported on "file". */
export function validateMediaFile(input: MediaFileInput): Result<ValidMediaFile> {
  const { type, size } = input;
  if (size === 0) return { ok: false, errors: { file: "Choose an image or video to upload." } };
  if (isImageType(type)) {
    if (size > MAX_IMAGE_BYTES)
      return { ok: false, errors: { file: "Images must be 10 MB or smaller." } };
    return { ok: true, value: { kind: "image", type, extension: IMAGE_TYPES[type] } };
  }
  if (isVideoType(type)) {
    if (size > MAX_VIDEO_BYTES)
      return { ok: false, errors: { file: "Videos must be 50 MB or smaller. Compress it first." } };
    return { ok: true, value: { kind: "video", type, extension: VIDEO_TYPES[type] } };
  }
  return {
    ok: false,
    errors: { file: "Use a JPEG, PNG, WebP or AVIF image, or an MP4 or WebM video." },
  };
}

export function validateMediaDetails(input: MediaDetailsInput): Result<ValidMediaDetails> {
  const errors: FieldErrors = {};
  const altText = describe(input.altText, errors);
  const folderId = optional(input.folderId ?? "");
  if (folderId && !UUID.test(folderId)) errors.folderId = "Choose a folder from the list.";
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { altText, credit: optional(input.credit), folderId } };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type MediaFolderInput = { name: string; parentId: string };
export type ValidMediaFolder = { name: string; parentId: string | null };

/** A folder name: 1–60 characters, no slash (paths are shown as "Japan / Kyoto"). */
export function validateMediaFolder(input: MediaFolderInput): Result<ValidMediaFolder> {
  const name = input.name.trim().replace(/\s+/g, " ");
  const parentId = optional(input.parentId);
  const errors: FieldErrors = {};
  if (!name) errors.name = "Name the folder.";
  else if (name.length > MAX_FOLDER_NAME)
    errors.name = `Folder names must be at most ${MAX_FOLDER_NAME} characters.`;
  else if (name.includes("/")) errors.name = "Folder names cannot contain a slash.";
  if (parentId && !UUID.test(parentId)) errors.name = "The parent folder was not found.";
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { name, parentId } };
}

export function validateMediaUpload(input: MediaUploadInput): Result<ValidMediaUpload> {
  const details = validateMediaDetails(input);
  if (!details.ok) return details;
  const dimension = (s: string) => {
    const n = parseWholeNumber(s);
    return n && n > 0 ? n : null;
  };
  return {
    ok: true,
    value: {
      ...details.value,
      kind: input.kind,
      width: dimension(input.width),
      height: dimension(input.height),
    },
  };
}

function describe(altText: string, errors: FieldErrors): string {
  const alt = altText.trim();
  if (!alt) errors.altText = "Describe it for people who cannot see it.";
  else if (alt.length > MAX_ALT_TEXT) {
    errors.altText = `Alt text must be at most ${MAX_ALT_TEXT} characters.`;
  }
  return alt;
}
