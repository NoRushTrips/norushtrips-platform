// Business identity application service: form input → domain validation → repository (ADMIN only).
import { validateBusinessProfile, type BusinessProfileInput } from "@norush/domain";
import { saveBusinessProfile } from "@norush/database";
import { invalid, repositoryFailure, rows, text, type FormState } from "./forms";
import { requirePermission } from "./staff";
import { staffDb } from "./supabase";

function inputFromForm(fd: FormData): BusinessProfileInput {
  return {
    brandName: text(fd, "brandName"),
    legalName: text(fd, "legalName"),
    phone: text(fd, "phone"),
    whatsapp: text(fd, "whatsapp"),
    email: text(fd, "email"),
    privacyEmail: text(fd, "privacyEmail"),
    hoursNote: text(fd, "hoursNote"),
    social: {
      instagram: text(fd, "social.instagram"),
      facebook: text(fd, "social.facebook"),
      youtube: text(fd, "social.youtube"),
      linkedin: text(fd, "social.linkedin"),
      x: text(fd, "social.x"),
      pinterest: text(fd, "social.pinterest"),
    },
    addressStreet: text(fd, "addressStreet"),
    addressLocality: text(fd, "addressLocality"),
    addressCity: text(fd, "addressCity"),
    addressRegion: text(fd, "addressRegion"),
    addressPostalCode: text(fd, "addressPostalCode"),
    addressCountry: text(fd, "addressCountry"),
    googleBusinessUrl: text(fd, "googleBusinessUrl"),
    googleMapsUrl: text(fd, "googleMapsUrl"),
    openingHours: rows(fd, "openingHours"),
    serviceArea: text(fd, "serviceArea"),
    foundedYear: text(fd, "foundedYear"),
    gstin: text(fd, "gstin"),
    registrations: rows(fd, "registrations"),
    siteDescription: text(fd, "siteDescription"),
    shareMediaId: text(fd, "shareMediaId"),
    aboutSummary: text(fd, "aboutSummary"),
    googleVerification: text(fd, "googleVerification"),
    bingVerification: text(fd, "bingVerification"),
  };
}

export async function saveBusiness(fd: FormData): Promise<FormState> {
  await requirePermission("settings.manage");
  const result = validateBusinessProfile(inputFromForm(fd));
  if (!result.ok) return invalid(result.errors);
  try {
    await saveBusinessProfile(await staffDb(), result.value);
  } catch (error) {
    return repositoryFailure(error);
  }
  return { ok: true, message: "Saved." };
}
