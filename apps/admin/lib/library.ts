// Experiences and accommodations application service: form input → domain validation → repository.
import { validateAccommodation, validateExperience } from "@norush/domain";
import {
  createAccommodation,
  createExperience,
  deleteAccommodation,
  deleteExperience,
  getAccommodationForEdit,
  getExperienceForEdit,
  updateAccommodation,
  updateExperience,
} from "@norush/database";
import { invalid, repositoryFailure, text, type FormState } from "./forms";
import { requirePermission } from "./staff";
import { staffDb } from "./supabase";

const experienceInput = (fd: FormData) => ({
  title: text(fd, "title"),
  description: text(fd, "description"),
  destinationId: text(fd, "destinationId"),
  mediaId: text(fd, "mediaId"),
});

const accommodationInput = (fd: FormData) => ({
  name: text(fd, "name"),
  location: text(fd, "location"),
  description: text(fd, "description"),
  destinationId: text(fd, "destinationId"),
  mediaId: text(fd, "mediaId"),
});

/** Creates (no id) or updates an experience; returns the id on success. */
export async function saveExperience(
  id: string | undefined,
  fd: FormData,
): Promise<FormState & { id?: string }> {
  await requirePermission("content.edit");
  const result = validateExperience(experienceInput(fd));
  if (!result.ok) return invalid(result.errors);
  try {
    const db = await staffDb();
    if (id) await updateExperience(db, id, result.value);
    return { ok: true, message: "Saved.", id: id ?? (await createExperience(db, result.value)) };
  } catch (error) {
    return repositoryFailure(error);
  }
}

/** Creates (no id) or updates an accommodation; returns the id on success. */
export async function saveAccommodation(
  id: string | undefined,
  fd: FormData,
): Promise<FormState & { id?: string }> {
  await requirePermission("content.edit");
  const result = validateAccommodation(accommodationInput(fd));
  if (!result.ok) return invalid(result.errors);
  try {
    const db = await staffDb();
    if (id) await updateAccommodation(db, id, result.value);
    return { ok: true, message: "Saved.", id: id ?? (await createAccommodation(db, result.value)) };
  } catch (error) {
    return repositoryFailure(error);
  }
}

/** Deletes an experience only when no tour uses it. */
export async function removeExperience(id: string): Promise<FormState> {
  await requirePermission("content.edit");
  const db = await staffDb();
  const experience = await getExperienceForEdit(db, id);
  if (!experience) return { ok: true };
  if (experience.usedBy.length > 0) {
    return { message: "Remove this experience from its tours first." };
  }
  try {
    await deleteExperience(db, id);
  } catch (error) {
    return repositoryFailure(error);
  }
  return { ok: true };
}

/** Deletes an accommodation only when no tour stays there. */
export async function removeAccommodation(id: string): Promise<FormState> {
  await requirePermission("content.edit");
  const db = await staffDb();
  const accommodation = await getAccommodationForEdit(db, id);
  if (!accommodation) return { ok: true };
  if (accommodation.usedBy.length > 0) {
    return { message: "Remove this place to stay from its tours first." };
  }
  try {
    await deleteAccommodation(db, id);
  } catch (error) {
    return repositoryFailure(error);
  }
  return { ok: true };
}
