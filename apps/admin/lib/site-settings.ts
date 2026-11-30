// Site settings application service: form input → domain validation → repository.
import { validateHomeSettings } from "@norush/domain";
import { updateHomeSettings } from "@norush/database";
import { invalid, repositoryFailure, text, type FormState } from "./forms";
import { requirePermission } from "./staff";
import { staffDb } from "./supabase";

export async function saveHomeSettings(fd: FormData): Promise<FormState> {
  await requirePermission("content.edit");
  const result = validateHomeSettings({
    heroMediaId: text(fd, "heroMediaId"),
    heroVideoId: text(fd, "heroVideoId"),
  });
  if (!result.ok) return invalid(result.errors);
  try {
    await updateHomeSettings(await staffDb(), result.value);
  } catch (error) {
    return repositoryFailure(error);
  }
  return { ok: true, message: "Saved." };
}
