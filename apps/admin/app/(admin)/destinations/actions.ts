"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { PublishAction } from "@norush/domain";
import { changeDestinationStatus, createDestination, updateDestination } from "@/lib/destinations";
import type { FormState } from "@/lib/forms";
import { withWebsiteRefresh } from "@/lib/website";

export async function createDestinationAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const result = await createDestination(fd);
  if (!("id" in result)) return result;
  revalidatePath("/destinations");
  redirect(`/destinations/${result.id}?created=1`);
}

export async function saveDestinationAction(
  id: string,
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const result = await updateDestination(id, fd);
  if (result.ok) {
    revalidatePath("/destinations");
    revalidatePath(`/destinations/${id}`);
  }
  return withWebsiteRefresh(result);
}

export async function changeDestinationStatusAction(
  id: string,
  action: PublishAction,
): Promise<FormState> {
  const result = await changeDestinationStatus(id, action);
  if (result.ok) {
    revalidatePath("/destinations");
    revalidatePath(`/destinations/${id}`);
    revalidatePath("/");
  }
  return withWebsiteRefresh(result);
}
