"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/lib/forms";
import { withWebsiteRefresh } from "@/lib/website";
import { removeExperience, saveExperience } from "@/lib/library";

export async function saveExperienceAction(
  id: string | undefined,
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const result = await saveExperience(id, fd);
  if (!result.ok) return result;
  revalidatePath("/experiences");
  // A new record is not used by any tour yet, so only edits can change the website.
  if (!id) redirect(`/experiences/${result.id}?created=1`);
  revalidatePath(`/experiences/${id}`);
  return withWebsiteRefresh(result);
}

export async function deleteExperienceAction(id: string): Promise<FormState> {
  const result = await removeExperience(id);
  if (!result.ok) return result;
  revalidatePath("/experiences");
  redirect("/experiences");
}
