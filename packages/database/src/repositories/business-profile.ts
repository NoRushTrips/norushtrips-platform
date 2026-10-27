// Business identity: the single business_profile row (owner request, 27 October 2026). Anyone may
// read it (the website shows it); only an ADMIN may change it (RLS).
import type { ValidBusinessProfile, Weekday } from "@norush/domain";
import type { NoRushClient } from "../client";
import { toImage, type Image } from "../media";
import { toRepositoryError } from "./errors";

export type BusinessProfileRecord = ValidBusinessProfile & {
  /** The default share image, resolved to a URL (website use). */
  shareImage?: Image;
  updatedAt: string | null;
};

const MEDIA = "storage_path, external_url, alt_text";

type Row = {
  brand_name: string;
  legal_name: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  privacy_email: string | null;
  hours_note: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  youtube_url: string | null;
  linkedin_url: string | null;
  x_url: string | null;
  pinterest_url: string | null;
  address_street: string | null;
  address_locality: string | null;
  address_city: string | null;
  address_region: string | null;
  address_postal_code: string | null;
  address_country: string;
  google_business_url: string | null;
  google_maps_url: string | null;
  opening_hours: { day: Weekday; opens: string; closes: string }[];
  service_area: string | null;
  founded_year: number | null;
  gstin: string | null;
  registrations: { name: string; number: string }[];
  site_description: string | null;
  share_media_id: string | null;
  about_summary: string | null;
  google_verification: string | null;
  bing_verification: string | null;
  updated_at: string;
  share: { storage_path: string | null; external_url: string | null; alt_text: string } | null;
};

/** Defaults when the row cannot be read, so the website still renders. */
export const EMPTY_BUSINESS_PROFILE: BusinessProfileRecord = {
  brandName: "NoRush",
  legalName: null,
  phone: null,
  whatsapp: null,
  email: null,
  privacyEmail: null,
  hoursNote: null,
  social: {
    instagram: null,
    facebook: null,
    youtube: null,
    linkedin: null,
    x: null,
    pinterest: null,
  },
  addressStreet: null,
  addressLocality: null,
  addressCity: null,
  addressRegion: null,
  addressPostalCode: null,
  addressCountry: "IN",
  googleBusinessUrl: null,
  googleMapsUrl: null,
  openingHours: [],
  serviceArea: null,
  foundedYear: null,
  gstin: null,
  registrations: [],
  siteDescription: null,
  shareMediaId: null,
  aboutSummary: null,
  googleVerification: null,
  bingVerification: null,
  updatedAt: null,
};

export async function getBusinessProfile(client: NoRushClient): Promise<BusinessProfileRecord> {
  const { data, error } = await client
    .from("business_profile")
    .select(`*, share:media_assets!business_profile_share_media_id_fkey(${MEDIA})`)
    .maybeSingle();
  if (error) throw toRepositoryError("load the business profile", error, "profile");
  if (!data) return EMPTY_BUSINESS_PROFILE;
  const r = data as unknown as Row;
  return {
    brandName: r.brand_name,
    legalName: r.legal_name,
    phone: r.phone,
    whatsapp: r.whatsapp,
    email: r.email,
    privacyEmail: r.privacy_email,
    hoursNote: r.hours_note,
    social: {
      instagram: r.instagram_url,
      facebook: r.facebook_url,
      youtube: r.youtube_url,
      linkedin: r.linkedin_url,
      x: r.x_url,
      pinterest: r.pinterest_url,
    },
    addressStreet: r.address_street,
    addressLocality: r.address_locality,
    addressCity: r.address_city,
    addressRegion: r.address_region,
    addressPostalCode: r.address_postal_code,
    addressCountry: r.address_country,
    googleBusinessUrl: r.google_business_url,
    googleMapsUrl: r.google_maps_url,
    openingHours: r.opening_hours ?? [],
    serviceArea: r.service_area,
    foundedYear: r.founded_year,
    gstin: r.gstin,
    registrations: r.registrations ?? [],
    siteDescription: r.site_description,
    shareMediaId: r.share_media_id,
    shareImage: toImage(client, r.share),
    aboutSummary: r.about_summary,
    googleVerification: r.google_verification,
    bingVerification: r.bing_verification,
    updatedAt: r.updated_at,
  };
}

/** Saves the profile (ADMIN only; the database refuses anyone else). */
export async function saveBusinessProfile(
  client: NoRushClient,
  p: ValidBusinessProfile,
): Promise<void> {
  const { data, error } = await client
    .from("business_profile")
    .update({
      brand_name: p.brandName,
      legal_name: p.legalName,
      phone: p.phone,
      whatsapp: p.whatsapp,
      email: p.email,
      privacy_email: p.privacyEmail,
      hours_note: p.hoursNote,
      instagram_url: p.social.instagram,
      facebook_url: p.social.facebook,
      youtube_url: p.social.youtube,
      linkedin_url: p.social.linkedin,
      x_url: p.social.x,
      pinterest_url: p.social.pinterest,
      address_street: p.addressStreet,
      address_locality: p.addressLocality,
      address_city: p.addressCity,
      address_region: p.addressRegion,
      address_postal_code: p.addressPostalCode,
      address_country: p.addressCountry,
      google_business_url: p.googleBusinessUrl,
      google_maps_url: p.googleMapsUrl,
      opening_hours: p.openingHours,
      service_area: p.serviceArea,
      founded_year: p.foundedYear,
      gstin: p.gstin,
      registrations: p.registrations,
      site_description: p.siteDescription,
      share_media_id: p.shareMediaId,
      about_summary: p.aboutSummary,
      google_verification: p.googleVerification,
      bing_verification: p.bingVerification,
    })
    .eq("id", true)
    .select("id");
  if (error) throw toRepositoryError("save the business profile", error, "profile");
  if (data.length === 0)
    throw toRepositoryError("save the business profile", { code: "42501", message: "" }, "profile");
}
