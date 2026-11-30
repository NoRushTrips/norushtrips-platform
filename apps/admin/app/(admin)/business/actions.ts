"use server";

import { revalidatePath } from "next/cache";
import { saveBusiness } from "@/lib/business";
import type { FormState } from "@/lib/forms";
import { withWebsiteRefresh } from "@/lib/website";

export async function saveBusinessAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const result = await saveBusiness(fd);
  if (result.ok) revalidatePath("/business");
  return withWebsiteRefresh(result);
}
