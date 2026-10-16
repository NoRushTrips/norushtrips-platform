"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/lib/forms";
import { withWebsiteRefresh } from "@/lib/website";
import { removeImage, saveImageDetails, uploadImage } from "@/lib/media";

export async function uploadImageAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const result = await uploadImage(fd);
  if (!result.ok) return result;
  revalidatePath("/media");
  redirect(`/media/${result.id}?uploaded=1`);
}

export async function saveImageDetailsAction(
  id: string,
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const result = await saveImageDetails(id, fd);
  if (result.ok) {
    revalidatePath("/media");
    revalidatePath(`/media/${id}`);
  }
  return withWebsiteRefresh(result);
}

export async function deleteImageAction(id: string): Promise<FormState> {
  const result = await removeImage(id);
  if (!result.ok) return result;
  revalidatePath("/media");
  redirect("/media");
}
