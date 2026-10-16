// Media application service: uploaded file and details → domain validation → repository.
import { validateMediaDetails, validateMediaUpload } from "@norush/domain";
import { deleteMedia, getMediaForEdit, updateMediaDetails, uploadMedia } from "@norush/database";
import { invalid, repositoryFailure, text, type FormState } from "./forms";
import { requirePermission } from "./staff";
import { staffDb } from "./supabase";

/** Uploads an image with its alt text; returns the new media id on success. */
export async function uploadImage(fd: FormData): Promise<FormState & { id?: string }> {
  await requirePermission("content.edit");
  const file = fd.get("file");
  const isFile = file instanceof File;
  const result = validateMediaUpload({
    type: isFile ? file.type : "",
    size: isFile ? file.size : 0,
    altText: text(fd, "altText"),
    credit: text(fd, "credit"),
    width: text(fd, "width"),
    height: text(fd, "height"),
  });
  if (!result.ok || !isFile) return invalid(result.ok ? {} : result.errors);
  try {
    const id = await uploadMedia(await staffDb(), await file.arrayBuffer(), result.value);
    return { ok: true, message: "Uploaded.", id };
  } catch (error) {
    return repositoryFailure(error);
  }
}

export async function saveImageDetails(id: string, fd: FormData): Promise<FormState> {
  await requirePermission("content.edit");
  const result = validateMediaDetails({
    altText: text(fd, "altText"),
    credit: text(fd, "credit"),
  });
  if (!result.ok) return invalid(result.errors);
  try {
    await updateMediaDetails(await staffDb(), id, result.value);
  } catch (error) {
    return repositoryFailure(error);
  }
  return { ok: true, message: "Saved." };
}

/** Deletes an image only when nothing uses it. */
export async function removeImage(id: string): Promise<FormState> {
  await requirePermission("content.edit");
  const db = await staffDb();
  const media = await getMediaForEdit(db, id);
  if (!media) return { ok: true };
  if (media.uses.length > 0)
    return { message: "Choose another image where this one is used first." };
  try {
    await deleteMedia(db, id);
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
