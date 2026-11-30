// Business identity (owner request, 27 October 2026): contact details, social profiles, local SEO
// and SEO/AI defaults, edited by an ADMIN and shown across the website. Framework-free.
import { optional, type FieldErrors, type Result } from "./validation";

export const WEEKDAYS = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
} as const;
export type Weekday = keyof typeof WEEKDAYS;

export const SOCIAL_NETWORKS = {
  instagram: "Instagram",
  facebook: "Facebook",
  youtube: "YouTube",
  linkedin: "LinkedIn",
  x: "X (Twitter)",
  pinterest: "Pinterest",
} as const;
export type SocialNetwork = keyof typeof SOCIAL_NETWORKS;

export const MAX_SITE_DESCRIPTION = 300;
export const MAX_ABOUT_SUMMARY = 1000;

export type OpeningHoursInput = { day: string; opens: string; closes: string };
export type RegistrationInput = { name: string; number: string };

/** Raw editor input: every value as typed. */
export type BusinessProfileInput = {
  brandName: string;
  legalName: string;
  phone: string;
  whatsapp: string;
  email: string;
  privacyEmail: string;
  hoursNote: string;
  social: Record<SocialNetwork, string>;
  addressStreet: string;
  addressLocality: string;
  addressCity: string;
  addressRegion: string;
  addressPostalCode: string;
  addressCountry: string;
  googleBusinessUrl: string;
  googleMapsUrl: string;
  openingHours: OpeningHoursInput[];
  serviceArea: string;
  foundedYear: string;
  gstin: string;
  registrations: RegistrationInput[];
  siteDescription: string;
  shareMediaId: string;
  aboutSummary: string;
  googleVerification: string;
  bingVerification: string;
};

export type ValidBusinessProfile = {
  brandName: string;
  legalName: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  privacyEmail: string | null;
  hoursNote: string | null;
  social: Record<SocialNetwork, string | null>;
  addressStreet: string | null;
  addressLocality: string | null;
  addressCity: string | null;
  addressRegion: string | null;
  addressPostalCode: string | null;
  addressCountry: string;
  googleBusinessUrl: string | null;
  googleMapsUrl: string | null;
  openingHours: { day: Weekday; opens: string; closes: string }[];
  serviceArea: string | null;
  foundedYear: number | null;
  gstin: string | null;
  registrations: { name: string; number: string }[];
  siteDescription: string | null;
  shareMediaId: string | null;
  aboutSummary: string | null;
  googleVerification: string | null;
  bingVerification: string | null;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const GSTIN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const isWeekday = (v: string): v is Weekday => v in WEEKDAYS;

/** "+91 98765 43210" stays as typed for display; it needs a + and at least 8 digits. */
function phone(value: string, field: string, errors: FieldErrors): string | null {
  const v = optional(value);
  if (v && !/^\+[\d\s()-]+$/.test(v))
    errors[field] = "Start with + and the country code, e.g. +91 98765 43210.";
  else if (v && v.replace(/\D/g, "").length < 8) errors[field] = "That number looks too short.";
  return v;
}

function email(value: string, field: string, errors: FieldErrors): string | null {
  const v = optional(value)?.toLowerCase() ?? null;
  if (v && !EMAIL.test(v)) errors[field] = "Use an address like hello@norushtrips.com.";
  return v;
}

function link(value: string, field: string, errors: FieldErrors): string | null {
  const v = optional(value);
  if (v && !/^https:\/\/\S+$/.test(v)) errors[field] = "Use the full https:// address.";
  return v;
}

/**
 * A verification code may be pasted as the whole meta tag; keep only its content value.
 * e.g. <meta name="google-site-verification" content="abc123" /> → abc123
 */
export function verificationCode(value: string): string | null {
  const v = optional(value);
  if (!v) return null;
  return v.match(/content=["']([^"']+)["']/)?.[1]?.trim() ?? v;
}

export function validateBusinessProfile(
  input: BusinessProfileInput,
  today: Date = new Date(),
): Result<ValidBusinessProfile> {
  const errors: FieldErrors = {};
  const brandName = input.brandName.trim();
  if (!brandName) errors.brandName = "The brand name is required.";

  const social = Object.fromEntries(
    (Object.keys(SOCIAL_NETWORKS) as SocialNetwork[]).map((n) => [
      n,
      link(input.social[n] ?? "", `social.${n}`, errors),
    ]),
  ) as Record<SocialNetwork, string | null>;

  const country = (optional(input.addressCountry) ?? "IN").toUpperCase();
  if (!/^[A-Z]{2}$/.test(country))
    errors.addressCountry = "Use a two-letter country code, e.g. IN.";
  const postalCode = optional(input.addressPostalCode);
  if (postalCode && country === "IN" && !/^\d{6}$/.test(postalCode))
    errors.addressPostalCode = "An Indian PIN code has 6 digits.";

  const openingHours = input.openingHours
    .filter((h) => h.day.trim() || h.opens.trim() || h.closes.trim())
    .map((h, i) => {
      const day = h.day.trim();
      const opens = h.opens.trim();
      const closes = h.closes.trim();
      if (!isWeekday(day)) errors[`openingHours.${i}.day`] = "Choose a day.";
      if (!TIME.test(opens)) errors[`openingHours.${i}.opens`] = "Use 24-hour time, e.g. 10:00.";
      if (!TIME.test(closes)) errors[`openingHours.${i}.closes`] = "Use 24-hour time, e.g. 19:00.";
      else if (TIME.test(opens) && closes <= opens)
        errors[`openingHours.${i}.closes`] = "Closing time must be after opening time.";
      return { day: isWeekday(day) ? day : "monday", opens, closes };
    });

  const yearText = optional(input.foundedYear);
  const foundedYear = yearText ? Number(yearText) : null;
  if (
    yearText &&
    (!/^\d{4}$/.test(yearText) || foundedYear! < 1900 || foundedYear! > today.getFullYear())
  )
    errors.foundedYear = `Use a year between 1900 and ${today.getFullYear()}.`;

  const gstin = optional(input.gstin)?.toUpperCase() ?? null;
  if (gstin && !GSTIN.test(gstin))
    errors.gstin = "A GSTIN has 15 characters, e.g. 07AAACN1234F1Z5.";

  const registrations = input.registrations
    .filter((r) => r.name.trim() || r.number.trim())
    .map((r, i) => {
      if (!r.name.trim())
        errors[`registrations.${i}.name`] = "Name the body, e.g. Ministry of Tourism.";
      return { name: r.name.trim(), number: r.number.trim() };
    });

  const siteDescription = optional(input.siteDescription);
  if (siteDescription && siteDescription.length > MAX_SITE_DESCRIPTION)
    errors.siteDescription = `At most ${MAX_SITE_DESCRIPTION} characters.`;
  const aboutSummary = optional(input.aboutSummary);
  if (aboutSummary && aboutSummary.length > MAX_ABOUT_SUMMARY)
    errors.aboutSummary = `At most ${MAX_ABOUT_SUMMARY} characters.`;

  const value: ValidBusinessProfile = {
    brandName,
    legalName: optional(input.legalName),
    phone: phone(input.phone, "phone", errors),
    whatsapp: phone(input.whatsapp, "whatsapp", errors),
    email: email(input.email, "email", errors),
    privacyEmail: email(input.privacyEmail, "privacyEmail", errors),
    hoursNote: optional(input.hoursNote),
    social,
    addressStreet: optional(input.addressStreet),
    addressLocality: optional(input.addressLocality),
    addressCity: optional(input.addressCity),
    addressRegion: optional(input.addressRegion),
    addressPostalCode: postalCode,
    addressCountry: country,
    googleBusinessUrl: link(input.googleBusinessUrl, "googleBusinessUrl", errors),
    googleMapsUrl: link(input.googleMapsUrl, "googleMapsUrl", errors),
    openingHours,
    serviceArea: optional(input.serviceArea),
    foundedYear: errors.foundedYear ? null : foundedYear,
    gstin,
    registrations,
    siteDescription,
    shareMediaId: optional(input.shareMediaId),
    aboutSummary,
    googleVerification: verificationCode(input.googleVerification),
    bingVerification: verificationCode(input.bingVerification),
  };
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value };
}
