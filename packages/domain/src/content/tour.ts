// Tour content rules (internal entity: Tour; public name: Journey). Framework-free: turns raw
// editor input into a validated tour, or field errors. The database enforces the same constraints.
import {
  SLUG_PATTERN,
  lines,
  paragraphs,
  parseDecimalAmount,
  parseWholeNumber,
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
};
export type NoteInput = { label: string; body: string };
export type FaqInput = { question: string; answer: string };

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
  priceAmount: string;
  priceCurrency: string;
  priceBasis: string;
  priceNote: string;
  sellingModes: string[];
  featured: boolean;
  heroMediaId: string;
  primaryDestinationId: string;
  seoTitle: string;
  seoDescription: string;
  lastReviewedAt: string;
  reviewedBy: string;
  route: RouteStopInput[];
  itinerary: ItineraryDayInput[];
  notes: NoteInput[];
  faqs: FaqInput[];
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
  /** Exact decimal string, never a float (ADR-010). */
  price: { amount: string; currency: string; basis: string | null; note: string | null } | null;
  sellingModes: SellingMode[];
  featured: boolean;
  heroMediaId: string | null;
  primaryDestinationId: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  lastReviewedAt: string | null;
  reviewedBy: string | null;
  route: { place: string; nights: number; note: string | null }[];
  itinerary: { dayNumber: number; title: string; location: string; description: string }[];
  notes: { label: string; body: string }[];
  faqs: { question: string; answer: string }[];
};

const optional = (s: string) => (s.trim() ? s.trim() : null);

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
      return {
        dayNumber: dayNumber ?? 0,
        title: d.title.trim(),
        location: d.location.trim(),
        description: d.description.trim(),
      };
    });

  const notes = input.notes
    .filter((n) => n.label.trim() || n.body.trim())
    .map((n, i) => {
      if (!n.label.trim()) errors[`notes.${i}.label`] = "Label is required.";
      if (!n.body.trim()) errors[`notes.${i}.body`] = "Text is required.";
      return { label: n.label.trim(), body: n.body.trim() };
    });

  const faqs = input.faqs
    .filter((f) => f.question.trim() || f.answer.trim())
    .map((f, i) => {
      if (!f.question.trim()) errors[`faqs.${i}.question`] = "Question is required.";
      if (!f.answer.trim()) errors[`faqs.${i}.answer`] = "Answer is required.";
      return { question: f.question.trim(), answer: f.answer.trim() };
    });

  const lastReviewedAt = input.lastReviewedAt.trim();
  if (lastReviewedAt && !/^\d{4}-\d{2}-\d{2}$/.test(lastReviewedAt)) {
    errors.lastReviewedAt = "Use a date like 2026-10-16.";
  }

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
      price,
      sellingModes,
      featured: input.featured,
      heroMediaId: optional(input.heroMediaId),
      primaryDestinationId: optional(input.primaryDestinationId),
      seoTitle: optional(input.seoTitle),
      seoDescription: optional(input.seoDescription),
      lastReviewedAt: lastReviewedAt || null,
      reviewedBy: optional(input.reviewedBy),
      route,
      itinerary: itinerary.sort((a, b) => a.dayNumber - b.dayNumber),
      notes,
      faqs,
    },
  };
}

// ── Publishing lifecycle (ADR-012) ────────────────────────────────────────────

export const PUBLISH_STATUSES = ["draft", "review", "published", "archived"] as const;
export type PublishStatus = (typeof PUBLISH_STATUSES)[number];

export type PublishAction =
  "submitForReview" | "returnToDraft" | "publish" | "unpublish" | "archive";

/** Target status for each action, and whether only an ADMIN may take it. */
export const PUBLISH_ACTIONS: Record<
  PublishAction,
  { from: readonly PublishStatus[]; to: PublishStatus; label: string; adminOnly: boolean }
> = {
  submitForReview: { from: ["draft"], to: "review", label: "Submit for review", adminOnly: false },
  returnToDraft: { from: ["review"], to: "draft", label: "Back to draft", adminOnly: false },
  publish: {
    from: ["draft", "review", "archived"],
    to: "published",
    label: "Publish",
    adminOnly: true,
  },
  unpublish: { from: ["published"], to: "draft", label: "Unpublish", adminOnly: true },
  archive: {
    from: ["draft", "review", "published"],
    to: "archived",
    label: "Archive",
    adminOnly: true,
  },
};

export function availableActions(status: PublishStatus, isAdmin: boolean): PublishAction[] {
  return (Object.keys(PUBLISH_ACTIONS) as PublishAction[]).filter((action) => {
    const rule = PUBLISH_ACTIONS[action];
    return rule.from.includes(status) && (isAdmin || !rule.adminOnly);
  });
}
