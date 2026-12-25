// Enquiries from the public site (Phase 11, ADR-016). Written through submit_enquiry, the only
// public write path: anonymous visitors have no table access.
import type { Attribution, ValidEnquiry } from "@norush/domain";
import type { NoRushClient } from "../client";

export type EnquiryFailure = "rate_limited" | "rejected" | "unavailable";

export class EnquiryError extends Error {
  constructor(
    readonly reason: EnquiryFailure,
    detail: string,
  ) {
    super(`Enquiry ${reason}: ${detail}`);
    this.name = "EnquiryError";
  }
}

/** Records the enquiry as Contact → Lead → TripRequest and returns the lead id. */
export async function submitEnquiry(
  client: NoRushClient,
  enquiry: ValidEnquiry,
  attribution: Attribution & { consent: boolean; consentNoticeVersion: string },
): Promise<string> {
  const { data, error } = await client.rpc("submit_enquiry", {
    p_enquiry: {
      journey_slug: enquiry.journeySlug ?? "",
      destination_idea: enquiry.destinationIdea ?? "",
      travel_month: enquiry.travelMonth ?? "",
      dates_flexible: enquiry.datesFlexible,
      duration: enquiry.duration ?? "",
      travelling_with: enquiry.travellingWith,
      adults: enquiry.adults,
      children: enquiry.children,
      priorities: enquiry.priorities,
      pace: enquiry.pace ?? "",
      budget: enquiry.budget ?? "",
      departure_city: enquiry.departureCity ?? "",
      name: enquiry.name,
      phone: enquiry.phone,
      email: enquiry.email,
      notes: enquiry.notes ?? "",
      customise: enquiry.customise,
      customise_changes: enquiry.customiseChanges,
    },
    p_attribution: {
      entry_point: attribution.entryPoint,
      landing_path: attribution.landingPath ?? "",
      referrer: attribution.referrer ?? "",
      utm_source: attribution.utm.source ?? "",
      utm_medium: attribution.utm.medium ?? "",
      utm_campaign: attribution.utm.campaign ?? "",
      utm_term: attribution.utm.term ?? "",
      utm_content: attribution.utm.content ?? "",
      consent: attribution.consent,
      consent_notice_version: attribution.consentNoticeVersion,
    },
  });
  if (error) {
    const reason: EnquiryFailure =
      error.code === "PT429"
        ? "rate_limited"
        : error.code?.startsWith("22") || error.code?.startsWith("23")
          ? "rejected"
          : "unavailable";
    throw new EnquiryError(reason, error.message);
  }
  return data;
}
