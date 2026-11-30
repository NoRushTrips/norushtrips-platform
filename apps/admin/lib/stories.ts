// Traveller stories application service: form input → domain validation → repository.
import { validateStory, type PublishAction } from "@norush/domain";
import {
  createStory,
  deleteStory,
  getStoryForEdit,
  setStoryStatus,
  updateStory,
} from "@norush/database";
import { invalid, repositoryFailure, text, type FormState } from "./forms";
import { applyPublishAction } from "./publishing";
import { requirePermission } from "./staff";
import { staffDb } from "./supabase";

const storyInput = (fd: FormData) => ({
  quote: text(fd, "quote"),
  travellerName: text(fd, "travellerName"),
  place: text(fd, "place"),
  tourId: text(fd, "tourId"),
  mediaId: text(fd, "mediaId"),
  position: text(fd, "position"),
});

/** Creates (no id, as a draft) or updates a story; returns the id on success. */
export async function saveStory(
  id: string | undefined,
  fd: FormData,
): Promise<FormState & { id?: string }> {
  await requirePermission("content.edit");
  const result = validateStory(storyInput(fd));
  if (!result.ok) return invalid(result.errors);
  try {
    const db = await staffDb();
    if (id) await updateStory(db, id, result.value);
    return { ok: true, message: "Saved.", id: id ?? (await createStory(db, result.value)) };
  } catch (error) {
    return repositoryFailure(error);
  }
}

export async function changeStoryStatus(id: string, action: PublishAction): Promise<FormState> {
  const db = await staffDb();
  return applyPublishAction(action, {
    thing: "story",
    currentStatus: async () => (await getStoryForEdit(db, id))?.status,
    setStatus: (status) => setStoryStatus(db, id, status),
  });
}

/** Deletes a story. A published one must be unpublished first, so it never vanishes unnoticed. */
export async function removeStory(id: string): Promise<FormState> {
  await requirePermission("content.edit");
  const db = await staffDb();
  const story = await getStoryForEdit(db, id);
  if (!story) return { ok: true };
  if (story.status === "published") return { message: "Unpublish this story before deleting it." };
  try {
    await deleteStory(db, id);
  } catch (error) {
    return repositoryFailure(error);
  }
  return { ok: true };
}
