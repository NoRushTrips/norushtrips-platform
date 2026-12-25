// Tour content rules (internal entity: Tour; public name: Journey). Framework-free: turns raw
// editor input into a validated tour, or field errors. The database enforces the same constraints.
import {
  SLUG_PATTERN,
  lines,
  optional,
  paragraphs,
  parseDecimalAmount,
  parseWholeNumber,
  validateFaqs,
  validateReviewDate,
  type FaqInput,
  type FieldErrors,
  type Result,
} from "./validation";

export const SELLING_MODES = ["FIT", "FIXED_DEPARTURE"] as const;
export type SellingMode = (typeof SELLING_MODES)[number];

export const MAX_TOUR_DAYS = 60;

export type RouteStopInput = { place: string; nights: string; note: string };
export type ItineraryDayInput = {
  day_number: string;
  title: string;
  location: string;
  description: string;
  // Day details (owner request, 23 December 2026), all optional.
  subtitle?: string;
  media_id?: string;
  distance?: string;
  travel_time?: string;
  /** Metres, as typed. */
  altitude_m?: string;
  stay?: string;
  /** Checkboxes: "true" when the meal is included. */
  meal_b?: string;
  meal_l?: string;
  meal_d?: string;
};

/** Meals a day can include: breakfast, lunch, dinner. */
export const MEALS = ["B", "L", "D"] as const;
export type Meal = (typeof MEALS)[number];

/** The highest altitude a day can be at, in metres (above the highest motorable passes). */
export const MAX_ALTITUDE_M = 9000;

/** Kinds of journey, for the Journeys page filter (owner decision, 25 December 2026). */
export const TOUR_TYPES = [
  ["culture", "Culture & heritage"],
  ["nature", "Nature & landscapes"],
  ["adventure", "Adventure & road trips"],
  ["wildlife", "Wildlife"],
  ["food", "Food & local life"],
  ["wellness", "Wellness & slow stays"],
  ["family", "Family"],
] as const;
export type TourType = (typeof TOUR_TYPES)[number][0];

export type ValidItineraryDay = {
  dayNumber: number;
  title: string;
  location: string;
  description: string;
  subtitle: string | null;
  mediaId: string | null;
  distance: string | null;
  travelTime: string | null;
  altitudeM: number | null;
  stay: string | null;
  meals: Meal[];
};
export type NoteInput = { label: string; body: string };
export type ExperiencePickInput = { experience_id: string };
export type StayInput = { accommodation_id: string; nights: string };

/** Raw editor input: every value as typed. */
export type TourInput = {
  title: string;
  slug: string;
  journeyNumber: string;
  durationDays: string;
  paceLabel: string;
  bestSeason: string;
  shortDescription: string;
  pacingSummary: string;
  regions: string;
  summary: string;
  whyThisJourney: string;
  pacingPoints: string;
  highlights: string;
  waysToTailor: string;
  whoItsFor: string;
  whatsIncluded: string;
  whatsExcluded: string;
  /** Ticked tour types; left out means none. */
  tourTypes?: string[];
  priceAmount: string;
  priceCurrency: string;
  priceBasis: string;
  priceNote: string;
  sellingModes: string[];
  featured: boolean;
  heroMediaId: string;
  heroVideoId: string;
  primaryDestinationId: string;
  seoTitle: string;
  seoDescription: string;
  lastReviewedAt: string;
  reviewedBy: string;
  route: RouteStopInput[];
  itinerary: ItineraryDayInput[];
  notes: NoteInput[];
  faqs: FaqInput[];
  experiences: ExperiencePickInput[];
  stays: StayInput[];
};

export type ValidTour = {
  title: string;
  slug: string;
  journeyNumber: number;
  durationDays: number;
  paceLabel: string;
  bestSeason: string;
  shortDescription: string;
  pacingSummary: string;
  regions: string[];
  summary: string[];
  whyThisJourney: string | null;
  pacingPoints: string[];
  highlights: string[];
  waysToTailor: string[];
  whoItsFor: string | null;
  whatsIncluded: string[];
  whatsExcluded: string[];
  tourTypes: TourType[];
  /** Exact decimal string, never a float (ADR-010). */
  price: { amount: string; currency: string; basis: string | null; note: string | null } | null;
  sellingModes: SellingMode[];
  featured: boolean;
  heroMediaId: string | null;
  heroVideoId: string | null;
  primaryDestinationId: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  lastReviewedAt: string | null;
  reviewedBy: string | null;
  route: { place: string; nights: number; note: string | null }[];
  itinerary: ValidItineraryDay[];
  notes: { label: string; body: string }[];
  faqs: { question: string; answer: string }[];
  /** Experience ids, in display order. */
  experiences: string[];
  stays: { accommodationId: string; nights: number }[];
};

export function validateTour(input: TourInput): Result<ValidTour> {
  const errors: FieldErrors = {};
  const req = (field: string, value: string, label: string, max?: number) => {
    const v = value.trim();
    if (!v) errors[field] = `${label} is required.`;
    else if (max && v.length > max) errors[field] = `${label} must be at most ${max} characters.`;
    return v;
  };

  const title = req("title", input.title, "Title", 120);
  const slug = req("slug", input.slug, "Slug", 80);
  if (slug && !SLUG_PATTERN.test(slug)) {
    errors.slug = "Use lowercase letters, numbers and single hyphens, e.g. japan-unhurried.";
  }

  const journeyNumber = parseWholeNumber(input.journeyNumber);
  if (!journeyNumber || journeyNumber < 1) errors.journeyNumber = "Enter a whole number from 1.";

  const durationDays = parseWholeNumber(input.durationDays);
  if (!durationDays || durationDays < 1 || durationDays > MAX_TOUR_DAYS) {
    errors.durationDays = `Enter a number of days from 1 to ${MAX_TOUR_DAYS}.`;
  }

  const paceLabel = req("paceLabel", input.paceLabel, "Pace", 40);
  const bestSeason = req("bestSeason", input.bestSeason, "Best season", 60);
  const shortDescription = req(
    "shortDescription",
    input.shortDescription,
    "Short description",
    300,
  );
  const pacingSummary = req("pacingSummary", input.pacingSummary, "Pacing summary", 120);

  // Price: all-or-nothing, exact decimal.
  let price: ValidTour["price"] = null;
  if (input.priceAmount.trim()) {
    const amount = parseDecimalAmount(input.priceAmount);
    const currency = input.priceCurrency.trim().toUpperCase();
    if (!amount) errors.priceAmount = "Enter an amount like 345000 or 345000.50.";
    if (!/^[A-Z]{3}$/.test(currency)) errors.priceCurrency = "Use a three-letter code, e.g. INR.";
    if (amount && /^[A-Z]{3}$/.test(currency)) {
      price = {
        amount,
        currency,
        basis: optional(input.priceBasis),
        note: optional(input.priceNote),
      };
    }
  }

  const tourTypes = [...new Set(input.tourTypes ?? [])];
  if (!tourTypes.every((t) => TOUR_TYPES.some(([key]) => key === t))) {
    errors.tourTypes = "Choose from the listed types.";
  }

  const sellingModes = input.sellingModes.filter((m): m is SellingMode =>
    (SELLING_MODES as readonly string[]).includes(m),
  );
  if (sellingModes.length === 0) errors.sellingModes = "Choose at least one selling mode.";

  const route = input.route
    .filter((r) => r.place.trim() || r.nights.trim() || r.note.trim())
    .map((r, i) => {
      const nights = parseWholeNumber(r.nights);
      if (!r.place.trim()) errors[`route.${i}.place`] = "Place is required.";
      if (!nights || nights < 1) errors[`route.${i}.nights`] = "Nights must be 1 or more.";
      return { place: r.place.trim(), nights: nights ?? 0, note: optional(r.note) };
    });

  const seenDays = new Set<number>();
  const itinerary = input.itinerary
    .filter((d) => d.title.trim() || d.description.trim() || d.location.trim())
    .map((d, i) => {
      const dayNumber = parseWholeNumber(d.day_number);
      if (!dayNumber || dayNumber < 1 || (durationDays && dayNumber > durationDays)) {
        errors[`itinerary.${i}.day_number`] =
          `Day must be between 1 and ${durationDays ?? "the duration"}.`;
      } else if (seenDays.has(dayNumber)) {
        errors[`itinerary.${i}.day_number`] = `Day ${dayNumber} is listed twice.`;
      }
      if (dayNumber) seenDays.add(dayNumber);
      if (!d.title.trim()) errors[`itinerary.${i}.title`] = "Title is required.";
      if (!d.location.trim()) errors[`itinerary.${i}.location`] = "Location is required.";
      if (!d.description.trim()) errors[`itinerary.${i}.description`] = "Description is required.";
      const short = (key: "subtitle" | "distance" | "travel_time" | "stay", max: number) => {
        const v = optional(d[key] ?? "");
        if (v && v.length > max) errors[`itinerary.${i}.${key}`] = `At most ${max} characters.`;
        return v;
      };
      let altitudeM: number | null = null;
      if ((d.altitude_m ?? "").trim()) {
        const metres = parseWholeNumber((d.altitude_m ?? "").replace(/[,\s]/g, ""));
        if (metres === undefined || metres > MAX_ALTITUDE_M) {
          errors[`itinerary.${i}.altitude_m`] =
            `Enter metres as a whole number up to ${MAX_ALTITUDE_M}.`;
        } else altitudeM = metres;
      }
      const ticked = { B: d.meal_b, L: d.meal_l, D: d.meal_d };
      return {
        dayNumber: dayNumber ?? 0,
        title: d.title.trim(),
        location: d.location.trim(),
        description: d.description.trim(),
        subtitle: short("subtitle", 160),
        mediaId: optional(d.media_id ?? ""),
        distance: short("distance", 40),
        travelTime: short("travel_time", 40),
        altitudeM,
        stay: short("stay", 120),
        meals: MEALS.filter((m) => ticked[m] === "true"),
      };
    });

  const notes = input.notes
    .filter((n) => n.label.trim() || n.body.trim())
    .map((n, i) => {
      if (!n.label.trim()) errors[`notes.${i}.label`] = "Label is required.";
      if (!n.body.trim()) errors[`notes.${i}.body`] = "Text is required.";
      return { label: n.label.trim(), body: n.body.trim() };
    });

  const faqs = validateFaqs(input.faqs, errors);

  const experiences: string[] = [];
  input.experiences.forEach((e, i) => {
    const id = e.experience_id.trim();
    if (!id) return;
    if (experiences.includes(id)) errors[`experiences.${i}.experience_id`] = "Listed twice.";
    experiences.push(id);
  });

  const stays = input.stays
    .filter((s) => s.accommodation_id.trim() || s.nights.trim())
    .map((s, i) => {
      const nights = parseWholeNumber(s.nights);
      if (!s.accommodation_id.trim()) {
        errors[`stays.${i}.accommodation_id`] = "Choose a place to stay.";
      }
      if (!nights || nights < 1) errors[`stays.${i}.nights`] = "Nights must be 1 or more.";
      return { accommodationId: s.accommodation_id.trim(), nights: nights ?? 0 };
    });
  const lastReviewedAt = validateReviewDate(input.lastReviewedAt, errors);

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      title,
      slug,
      journeyNumber: journeyNumber!,
      durationDays: durationDays!,
      paceLabel,
      bestSeason,
      shortDescription,
      pacingSummary,
      regions: input.regions
        .split(",")
        .map((r) => r.trim())
        .filter(Boolean),
      summary: paragraphs(input.summary),
      whyThisJourney: optional(input.whyThisJourney),
      pacingPoints: lines(input.pacingPoints),
      highlights: lines(input.highlights),
      waysToTailor: lines(input.waysToTailor),
      whoItsFor: optional(input.whoItsFor),
      whatsIncluded: lines(input.whatsIncluded),
      whatsExcluded: lines(input.whatsExcluded),
      tourTypes: tourTypes as TourType[],
      price,
      sellingModes,
      featured: input.featured,
      heroMediaId: optional(input.heroMediaId),
      heroVideoId: optional(input.heroVideoId),
      primaryDestinationId: optional(input.primaryDestinationId),
      seoTitle: optional(input.seoTitle),
      seoDescription: optional(input.seoDescription),
      lastReviewedAt,
      reviewedBy: optional(input.reviewedBy),
      route,
      itinerary: itinerary.sort((a, b) => a.dayNumber - b.dayNumber),
      notes,
      faqs,
      experiences,
      stays,
    },
  };
}

const COPY_SUFFIX = " (copy)";
const MAX_TITLE = 120;
const MAX_SLUG = 80;

/**
 * A copy of a tour for the admin's Duplicate (owner request, 23 December 2026): all of its
 * content, with "(copy)" on the title, the first free slug ending in -copy, -copy-2 and so on,
 * a new journey number, not featured, and no review date, since nobody has reviewed the copy.
 * The caller saves it as a draft, so it stays off the website until someone publishes it.
 */
export function copyOfTour(
  tour: ValidTour,
  { journeyNumber, takenSlugs }: { journeyNumber: number; takenSlugs: ReadonlySet<string> },
): ValidTour {
  const title = `${tour.title.slice(0, MAX_TITLE - COPY_SUFFIX.length)}${COPY_SUFFIX}`;
  let slug = "";
  for (let n = 1; !slug || takenSlugs.has(slug); n++) {
    const ending = n === 1 ? "-copy" : `-copy-${n}`;
    slug = `${tour.slug.slice(0, MAX_SLUG - ending.length).replace(/-+$/, "")}${ending}`;
  }
  return {
    ...tour,
    title,
    slug,
    journeyNumber,
    featured: false,
    lastReviewedAt: null,
    reviewedBy: null,
  };
}
