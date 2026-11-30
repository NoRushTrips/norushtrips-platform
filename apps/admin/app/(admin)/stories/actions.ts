"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { PublishAction } from "@norush/domain";
import type { FormState } from "@/lib/forms";
import { changeStoryStatus, removeStory, saveStory } from "@/lib/stories";
import { withWebsiteRefresh } from "@/lib/website";

export async function saveStoryAction(
  id: string | undefined,
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const result = await saveStory(id, fd);
  if (!result.ok) return result;
  revalidatePath("/stories");
  // A new story is a draft, so only edits can change the website.
  if (!id) redirect(`/stories/${result.id}?created=1`);
  revalidatePath(`/stories/${id}`);
  return withWebsiteRefresh(result);
}

export async function changeStoryStatusAction(id: string, action: PublishAction): Promise<FormState> {
  const result = await changeStoryStatus(id, action);
  if (result.ok) {
    revalidatePath("/stories");
    revalidatePath(`/stories/${id}`);
  }
  return withWebsiteRefresh(result);
}

export async function deleteStoryAction(id: string): Promise<FormState> {
  const result = await removeStory(id);
  if (!result.ok) return result;
  revalidatePath("/stories");
  redirect("/stories");
}
