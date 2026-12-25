"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { PublishAction } from "@norush/domain";
import type { FormState } from "@/lib/forms";
import { withWebsiteRefresh } from "@/lib/website";
import { changeTourStatus, createTour, duplicateTour, updateTour } from "@/lib/tours";

export async function createTourAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const result = await createTour(fd);
  if (!("id" in result)) return result;
  revalidatePath("/tours");
  redirect(`/tours/${result.id}?created=1`);
}

export async function saveTourAction(
  id: string,
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const result = await updateTour(id, fd);
  if (result.ok) {
    revalidatePath("/tours");
    revalidatePath(`/tours/${id}`);
  }
  return withWebsiteRefresh(result);
}

export async function changeTourStatusAction(
  id: string,
  action: PublishAction,
): Promise<FormState> {
  const result = await changeTourStatus(id, action);
  if (result.ok) {
    revalidatePath("/tours");
    revalidatePath(`/tours/${id}`);
    revalidatePath("/");
  }
  return withWebsiteRefresh(result);
}

/** Duplicates a tour and opens the copy, a draft until someone publishes it. */
export async function duplicateTourAction(id: string): Promise<FormState> {
  const result = await duplicateTour(id);
  if (!("id" in result)) return result;
  revalidatePath("/tours");
  redirect(`/tours/${result.id}?duplicated=1`);
}
