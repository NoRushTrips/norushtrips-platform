// Departures application service: form input → domain validation → repository.
import { validateDeparture } from "@norush/domain";
import {
  createDeparture,
  deleteDeparture,
  getDepartureTour,
  updateDeparture,
} from "@norush/database";
import { invalid, repositoryFailure, text, type FormState } from "./forms";
import { requirePermission } from "./staff";
import { staffDb } from "./supabase";

/** Creates (no id) or updates a departure; returns the id on success. */
export async function saveDeparture(
  id: string | undefined,
  fd: FormData,
): Promise<FormState & { id?: string }> {
  await requirePermission("departures.manage");
  const db = await staffDb();
  const tourId = text(fd, "tourId");
  const result = validateDeparture(
    {
      tourId,
      startDate: text(fd, "startDate"),
      endDate: text(fd, "endDate"),
      status: text(fd, "status"),
      capacity: text(fd, "capacity"),
      minGroupSize: text(fd, "minGroupSize"),
      bookedCount: text(fd, "bookedCount"),
      priceAmount: text(fd, "priceAmount"),
      priceCurrency: text(fd, "priceCurrency"),
      notes: text(fd, "notes"),
    },
    await getDepartureTour(db, tourId),
  );
  if (!result.ok) return invalid(result.errors);
  try {
    if (id) await updateDeparture(db, id, result.value);
    return { ok: true, message: "Saved.", id: id ?? (await createDeparture(db, result.value)) };
  } catch (error) {
    return repositoryFailure(error);
  }
}

export async function removeDeparture(id: string): Promise<FormState> {
  await requirePermission("departures.manage");
  try {
    await deleteDeparture(await staffDb(), id);
  } catch (error) {
    return repositoryFailure(error);
  }
  return { ok: true };
}
