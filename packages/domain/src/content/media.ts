// Media rules (blueprint §16, ADR-013): which images may be uploaded and what they must describe.
import { optional, parseWholeNumber, type FieldErrors, type Result } from "./validation";

/** Raster images only: SVG can carry scripts. Extension used for the stored file name. */
export const MEDIA_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
} as const;
export type MediaType = keyof typeof MEDIA_TYPES;

export const MAX_MEDIA_BYTES = 10 * 1024 * 1024;
export const MAX_ALT_TEXT = 200;

export type MediaDetailsInput = { altText: string; credit: string };
export type ValidMediaDetails = { altText: string; credit: string | null };

export type MediaUploadInput = MediaDetailsInput & {
  type: string;
  size: number;
  /** Pixel size as measured by the browser; optional. */
  width: string;
  height: string;
};
export type ValidMediaUpload = ValidMediaDetails & {
  type: MediaType;
  extension: string;
  width: number | null;
  height: number | null;
};

export function validateMediaDetails(input: MediaDetailsInput): Result<ValidMediaDetails> {
  const errors: FieldErrors = {};
  const altText = describe(input.altText, errors);
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { altText, credit: optional(input.credit) } };
}

export function validateMediaUpload(input: MediaUploadInput): Result<ValidMediaUpload> {
  const errors: FieldErrors = {};
  const isMediaType = (t: string): t is MediaType => t in MEDIA_TYPES;
  if (input.size === 0) errors.file = "Choose an image to upload.";
  else if (!isMediaType(input.type)) errors.file = "Use a JPEG, PNG, WebP or AVIF image.";
  else if (input.size > MAX_MEDIA_BYTES) errors.file = "The image must be 10 MB or smaller.";
  const altText = describe(input.altText, errors);
  if (Object.keys(errors).length > 0 || !isMediaType(input.type)) return { ok: false, errors };

  const dimension = (s: string) => {
    const n = parseWholeNumber(s);
    return n && n > 0 ? n : null;
  };
  return {
    ok: true,
    value: {
      type: input.type,
      extension: MEDIA_TYPES[input.type],
      altText,
      credit: optional(input.credit),
      width: dimension(input.width),
      height: dimension(input.height),
    },
  };
}

function describe(altText: string, errors: FieldErrors): string {
  const alt = altText.trim();
  if (!alt) errors.altText = "Describe the image for people who cannot see it.";
  else if (alt.length > MAX_ALT_TEXT) {
    errors.altText = `Alt text must be at most ${MAX_ALT_TEXT} characters.`;
  }
  return alt;
}
