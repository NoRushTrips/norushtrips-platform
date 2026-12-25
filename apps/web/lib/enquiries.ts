// Plan Your Trip application service (Phase 11): form data → spam checks → domain validation →
// repository (submit_enquiry). Business rules live in @norush/domain; nothing here touches a Tour.
import {
  ENQUIRY_FIELD_STEP,
  PRIVACY_NOTICE_VERSION,
  validateEnquiry,
  type Attribution,
  type FieldErrors,
} from "@norush/domain";
import { EnquiryError, submitEnquiry } from "@norush/database";
import type { StoredAttribution } from "@/components/enquiry/attribution";
import { publicDb } from "./db";

export type EnquiryState = {
  status: "idle" | "sent" | "invalid" | "failed";
  message?: string;
  errors?: FieldErrors;
  /** The first form step with an error, so the form can show it. */
  step?: 1 | 2 | 3;
};

/** Forms completed faster than this are almost certainly automated. */
const MIN_FILL_MS = 3000;

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "");

function attributionFrom(fd: FormData): Attribution {
  let stored: Partial<StoredAttribution> = {};
  try {
    stored = JSON.parse(text(fd, "attribution") || "{}") as Partial<StoredAttribution>;
  } catch {
    // Missing or tampered attribution is not a reason to lose an enquiry.
  }
  const clip = (value: unknown, max: number) =>
    typeof value === "string" && value ? value.slice(0, max) : null;
  const utm: Attribution["utm"] = {};
  for (const key of ["source", "medium", "campaign", "term", "content"] as const) {
    const value = clip(stored.utm?.[key], 200);
    if (value) utm[key] = value;
  }
  return {
    entryPoint:
      text(fd, "journeySlug") && text(fd, "entry") === "journey"
        ? "plan_this_journey"
        : "plan_your_trip",
    landingPath: clip(stored.landingPath, 500),
    referrer: clip(stored.referrer, 500),
    utm,
  };
}

export async function submitEnquiryForm(fd: FormData): Promise<EnquiryState> {
  // Spam checks: a hidden field people never see, and a minimum time to fill in the form. Bots
  // are told it worked, so they learn nothing.
  const startedAt = Number(text(fd, "startedAt"));
  if (text(fd, "website") || !Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_MS) {
    return { status: "sent" };
  }

  const result = validateEnquiry({
    journeySlug: text(fd, "journeySlug"),
    destinationIdea: text(fd, "destinationIdea"),
    travelMonth: text(fd, "travelMonth"),
    datesFlexible: fd.get("datesFlexible") === "on",
    duration: text(fd, "duration"),
    travellingWith: text(fd, "travellingWith"),
    adults: text(fd, "adults"),
    children: text(fd, "childCount"),
    priorities: fd.getAll("priorities").map(String),
    pace: text(fd, "pace"),
    budget: text(fd, "budget"),
    departureCity: text(fd, "departureCity"),
    name: text(fd, "fullName"),
    phone: text(fd, "phone"),
    email: text(fd, "email"),
    notes: text(fd, "notes"),
    customise: text(fd, "customise") === "1",
    customiseChanges: fd.getAll("customiseChanges").map(String),
  });
  if (!result.ok) {
    const steps = Object.keys(result.errors).map((field) => ENQUIRY_FIELD_STEP[field] ?? 3);
    return {
      status: "invalid",
      message: "Please check the highlighted details.",
      errors: result.errors,
      step: Math.min(...steps) as 1 | 2 | 3,
    };
  }

  try {
    await submitEnquiry(publicDb(), result.value, {
      ...attributionFrom(fd),
      // Sending the form after reading the notice beside the button is the consent (ADR-016).
      consent: true,
      consentNoticeVersion: PRIVACY_NOTICE_VERSION,
    });
  } catch (error) {
    if (!(error instanceof EnquiryError)) throw error;
    console.error(error);
    return {
      status: "failed",
      message:
        error.reason === "rate_limited"
          ? "We have already received several enquiries from you in the last hour. We will be in touch soon."
          : "We could not send your enquiry just now. Please try again in a moment.",
    };
  }
  return { status: "sent" };
}
