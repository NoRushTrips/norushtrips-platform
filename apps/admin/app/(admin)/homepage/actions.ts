"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/forms";
import { saveHomeSettings } from "@/lib/site-settings";
import { withWebsiteRefresh } from "@/lib/website";

export async function saveHomeSettingsAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const result = await saveHomeSettings(fd);
  if (result.ok) {
    revalidatePath("/homepage");
    revalidatePath("/media");
  }
  return withWebsiteRefresh(result);
}
