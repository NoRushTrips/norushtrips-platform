"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { removeDeparture, saveDeparture } from "@/lib/departures";
import type { FormState } from "@/lib/forms";

export async function saveDepartureAction(
  id: string | undefined,
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const result = await saveDeparture(id, fd);
  if (!result.ok) return result;
  revalidatePath("/departures");
  revalidatePath(`/tours/${String(fd.get("tourId"))}`);
  if (!id) redirect(`/departures/${result.id}?created=1`);
  revalidatePath(`/departures/${id}`);
  return result;
}

export async function deleteDepartureAction(id: string): Promise<FormState> {
  const result = await removeDeparture(id);
  if (!result.ok) return result;
  revalidatePath("/departures");
  redirect("/departures");
}
