// Plan Your Trip enquiry (blueprint §11, Phase 11): what a visitor tells us, validated. A valid
// enquiry becomes Contact → Lead → TripRequest; it never creates a Booking or changes a Tour.
// The database function submit_enquiry enforces the same value sets.
import type { FieldErrors, Result } from "../content/validation";

const options = <K extends string>(entries: readonly (readonly [K, string])[]) => entries;

export const TRAVEL_DURATIONS = options([
  ["up_to_1_week", "Up to a week"],
  ["1_to_2_weeks", "1–2 weeks"],
  ["2_to_3_weeks", "2–3 weeks"],
  ["over_3_weeks", "More than 3 weeks"],
  ["not_sure", "Not sure yet"],
] as const);

export const TRAVELLING_WITH = options([
  ["solo", "On my own"],
  ["couple", "As a couple"],
  ["family", "Family with children"],
  ["friends", "With friends"],
  ["extended_family", "Extended family"],
] as const);

export const TRAVEL_PRIORITIES = options([
  ["food", "Food and local life"],
  ["nature", "Nature and walks"],
  ["culture", "Culture and history"],
  ["comfort", "Comfortable stays"],
  ["rest", "Time to rest"],
  ["wildlife", "Wildlife"],
  ["children", "Travelling with children"],
  ["occasion", "A special occasion"],
] as const);

/**
 * Changes a traveller has in mind when customising a journey for their own group (owner decision,
 * 25 December 2026).
 */
export const CUSTOMISE_CHANGES = options([
  ["longer", "Make it longer"],
  ["shorter", "Make it shorter"],
  ["slower", "A slower pace"],
  ["stays", "Upgrade the stays"],
  ["places", "Add or swap places"],
  ["own_group", "Just our own group"],
] as const);

/** Pace preference (blueprint §11). */
export const PACE_PREFERENCES = options([
  ["easy", "Take it easy"],
  ["balanced", "Balanced"],
  ["more", "See a little more"],
] as const);

/** Per person, excluding flights. */
export const BUDGET_BANDS = options([
  ["under_150k", "Under ₹1.5 lakh"],
  ["150k_300k", "₹1.5–3 lakh"],
  ["300k_500k", "₹3–5 lakh"],
  ["over_500k", "Over ₹5 lakh"],
  ["not_sure", "Not sure yet"],
] as const);

type Key<T extends readonly (readonly [string, string])[]> = T[number][0];
export type TravelDuration = Key<typeof TRAVEL_DURATIONS>;
export type TravellingWith = Key<typeof TRAVELLING_WITH>;
export type TravelPriority = Key<typeof TRAVEL_PRIORITIES>;
export type PacePreference = Key<typeof PACE_PREFERENCES>;
export type BudgetBand = Key<typeof BUDGET_BANDS>;
export type CustomiseChange = Key<typeof CUSTOMISE_CHANGES>;

/** How the visitor reached the form (blueprint §11 entry routes A and B). */
export type EntryPoint = "plan_your_trip" | "plan_this_journey";

export const MAX_ADULTS = 20;
export const MAX_CHILDREN = 10;
export const MAX_NOTES = 2000;

/** Version of the privacy notice shown by the submit button; stored with the consent. */
export const PRIVACY_NOTICE_VERSION = "2026-10-16";

/** Raw form input: every value as typed. */
export type EnquiryInput = {
  journeySlug: string;
  destinationIdea: string;
  /** "YYYY-MM", or empty when not sure. */
  travelMonth: string;
  datesFlexible: boolean;
  duration: string;
  travellingWith: string;
  adults: string;
  children: string;
  priorities: string[];
  pace: string;
  budget: string;
  departureCity: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
  /** "Customise for your group": the chosen journey, changed for the traveller's own group. */
  customise?: boolean;
  customiseChanges?: string[];
};

export type Attribution = {
  entryPoint: EntryPoint;
  landingPath: string | null;
  referrer: string | null;
  utm: Partial<Record<"source" | "medium" | "campaign" | "term" | "content", string>>;
};

export type ValidEnquiry = {
  journeySlug: string | null;
  destinationIdea: string | null;
  /** First day of the month, "YYYY-MM-01". */
  travelMonth: string | null;
  datesFlexible: boolean;
  duration: TravelDuration | null;
  travellingWith: TravellingWith;
  adults: number;
  children: number;
  priorities: TravelPriority[];
  pace: PacePreference | null;
  budget: BudgetBand | null;
  departureCity: string | null;
  name: string;
  /** E.164-style, e.g. "+919876543210". */
  phone: string;
  /** Lower-cased. */
  email: string;
  notes: string | null;
  /** True only with a journey chosen. */
  customise: boolean;
  customiseChanges: CustomiseChange[];
};

/** Which form step each field is on, so the form can show the first step with an error. */
export const ENQUIRY_FIELD_STEP: Record<string, 1 | 2 | 3> = {
  journeySlug: 1,
  destinationIdea: 1,
  travelMonth: 1,
  duration: 1,
  travellingWith: 1,
  adults: 1,
  children: 1,
  customiseChanges: 1,
  priorities: 2,
  pace: 2,
  budget: 3,
  departureCity: 3,
  name: 3,
  phone: 3,
  email: 3,
  notes: 3,
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Normalises a mobile number to "+<country><number>". Ten digits without a country code are taken
 * as an Indian number (+91). Returns undefined when it cannot be a phone number.
 */
export function normalisePhone(text: string): string | undefined {
  const t = text.trim();
  if (!/^\+?[\d\s\-().]+$/.test(t)) return undefined;
  let digits = t.replace(/\D/g, "");
  if (!t.startsWith("+")) {
    if (digits.startsWith("00")) digits = digits.slice(2);
    else if (digits.length === 11 && digits.startsWith("0")) digits = `91${digits.slice(1)}`;
    else if (digits.length === 10) digits = `91${digits}`;
  }
  return digits.length >= 8 && digits.length <= 15 ? `+${digits}` : undefined;
}

const isOneOf = <T extends readonly (readonly [string, string])[]>(
  list: T,
  value: string,
): value is Key<T> => list.some(([key]) => key === value);

const text = (value: string, max: number) => value.trim().slice(0, max) || null;

export function validateEnquiry(input: EnquiryInput, today = new Date()): Result<ValidEnquiry> {
  const errors: FieldErrors = {};

  // Step 1 — trip basics
  let travelMonth: string | null = null;
  if (input.travelMonth.trim()) {
    const m = /^(\d{4})-(\d{2})$/.exec(input.travelMonth.trim());
    const thisMonth = today.getUTCFullYear() * 12 + today.getUTCMonth();
    const chosen = m ? Number(m[1]) * 12 + Number(m[2]) - 1 : NaN;
    if (
      !m ||
      Number(m[2]) < 1 ||
      Number(m[2]) > 12 ||
      chosen < thisMonth ||
      chosen > thisMonth + 36
    ) {
      errors.travelMonth = "Choose a month in the next three years.";
    } else travelMonth = `${input.travelMonth.trim()}-01`;
  }

  const duration = input.duration.trim();
  if (duration && !isOneOf(TRAVEL_DURATIONS, duration)) errors.duration = "Choose a trip length.";

  const travellingWith = input.travellingWith.trim();
  if (!isOneOf(TRAVELLING_WITH, travellingWith)) {
    errors.travellingWith = "Tell us who is travelling.";
  }

  const adults = Number(input.adults.trim() || "NaN");
  if (!Number.isInteger(adults) || adults < 1 || adults > MAX_ADULTS) {
    errors.adults = `Enter between 1 and ${MAX_ADULTS} adults.`;
  }
  const children = Number(input.children.trim() || "0");
  if (!Number.isInteger(children) || children < 0 || children > MAX_CHILDREN) {
    errors.children = `Enter between 0 and ${MAX_CHILDREN} children.`;
  }

  // A customisation needs a journey to customise; without one it is an ordinary enquiry.
  const customise = Boolean(input.customise) && input.journeySlug.trim() !== "";
  const customiseChanges = customise ? [...new Set(input.customiseChanges ?? [])] : [];
  if (!customiseChanges.every((c) => isOneOf(CUSTOMISE_CHANGES, c))) {
    errors.customiseChanges = "Choose from the listed options.";
  }

  // Step 2 — preferences
  const priorities = [...new Set(input.priorities)];
  if (!priorities.every((p) => isOneOf(TRAVEL_PRIORITIES, p))) {
    errors.priorities = "Choose from the listed options.";
  }
  const pace = input.pace.trim();
  if (pace && !isOneOf(PACE_PREFERENCES, pace)) errors.pace = "Choose a pace.";

  // Step 3 — practical details
  const budget = input.budget.trim();
  if (budget && !isOneOf(BUDGET_BANDS, budget)) errors.budget = "Choose a budget band.";

  const name = input.name.trim();
  if (!name) errors.name = "Tell us your name.";
  else if (name.length > 120) errors.name = "Your name must be at most 120 characters.";

  const phone = normalisePhone(input.phone);
  if (!input.phone.trim()) errors.phone = "Add a mobile number so we can reach you.";
  else if (!phone) errors.phone = "Enter a mobile number, e.g. +91 98765 43210.";

  const email = input.email.trim().toLowerCase();
  if (!email) errors.email = "Add your email address.";
  else if (email.length > 254 || !EMAIL.test(email)) errors.email = "Enter a valid email address.";

  if (input.notes.trim().length > MAX_NOTES) {
    errors.notes = `Keep notes to ${MAX_NOTES} characters.`;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      journeySlug: text(input.journeySlug, 80),
      destinationIdea: text(input.destinationIdea, 200),
      travelMonth,
      datesFlexible: input.datesFlexible,
      duration: (duration || null) as TravelDuration | null,
      travellingWith: travellingWith as TravellingWith,
      adults,
      children,
      priorities: priorities as TravelPriority[],
      pace: (pace || null) as PacePreference | null,
      budget: (budget || null) as BudgetBand | null,
      departureCity: text(input.departureCity, 80),
      name,
      phone: phone!,
      email,
      notes: text(input.notes, MAX_NOTES),
      customise,
      customiseChanges: customiseChanges as CustomiseChange[],
    },
  };
}
