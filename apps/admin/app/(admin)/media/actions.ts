"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { MediaFileInput } from "@norush/domain";
import type { FormState } from "@/lib/forms";
import { withWebsiteRefresh } from "@/lib/website";
import {
  finishUpload,
  removeMedia,
  saveMediaDetails,
  startUpload,
  type FinishUploadInput,
} from "@/lib/media";

export async function startUploadAction(file: MediaFileInput) {
  return startUpload(file);
}

export async function finishUploadAction(input: FinishUploadInput) {
  const result = await finishUpload(input);
  if (result.ok) revalidatePath("/media");
  return result;
}

export async function saveMediaDetailsAction(
  id: string,
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const result = await saveMediaDetails(id, fd);
  if (result.ok) {
    revalidatePath("/media");
    revalidatePath(`/media/${id}`);
  }
  return withWebsiteRefresh(result);
}

export async function deleteMediaAction(id: string): Promise<FormState> {
  const result = await removeMedia(id);
  if (!result.ok) return result;
  revalidatePath("/media");
  redirect("/media");
}
