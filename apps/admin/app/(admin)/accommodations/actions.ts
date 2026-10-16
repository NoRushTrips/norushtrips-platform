"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/lib/forms";
import { withWebsiteRefresh } from "@/lib/website";
import { removeAccommodation, saveAccommodation } from "@/lib/library";

export async function saveAccommodationAction(
  id: string | undefined,
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const result = await saveAccommodation(id, fd);
  if (!result.ok) return result;
  revalidatePath("/accommodations");
  // A new record is not used by any tour yet, so only edits can change the website.
  if (!id) redirect(`/accommodations/${result.id}?created=1`);
  revalidatePath(`/accommodations/${id}`);
  return withWebsiteRefresh(result);
}

export async function deleteAccommodationAction(id: string): Promise<FormState> {
  const result = await removeAccommodation(id);
  if (!result.ok) return result;
  revalidatePath("/accommodations");
  redirect("/accommodations");
}
