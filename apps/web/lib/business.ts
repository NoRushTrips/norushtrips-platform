// Business identity from the admin (owner request, 27 October 2026): contact details, social
// profiles, local SEO and SEO/AI defaults. Read once per render; defaults if it cannot be read.
import { cache } from "react";
import {
  EMPTY_BUSINESS_PROFILE,
  getBusinessProfile,
  type BusinessProfileRecord,
} from "@norush/database";
import { publicDb } from "@/lib/db";

export const getBusiness = cache(async (): Promise<BusinessProfileRecord> => {
  try {
    return await getBusinessProfile(publicDb());
  } catch {
    return EMPTY_BUSINESS_PROFILE;
  }
});
