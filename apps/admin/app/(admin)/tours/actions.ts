"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { PublishAction } from "@norush/domain";
import { applyPublishAction, createTour, updateTour, type FormState } from "@/lib/tours";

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
  return result;
}

export async function publishActionAction(id: string, action: PublishAction): Promise<FormState> {
  const result = await applyPublishAction(id, action);
  if (result.ok) {
    revalidatePath("/tours");
    revalidatePath(`/tours/${id}`);
    revalidatePath("/");
  }
  return result;
}
