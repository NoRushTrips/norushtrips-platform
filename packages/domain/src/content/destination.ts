// Destination content rules: the NoRush point of view on a country or region. Framework-free:
// turns raw editor input into a validated destination, or field errors.
import {
  SLUG_PATTERN,
  lines,
  optional,
  paragraphs,
  parseWholeNumber,
  validateFaqs,
  validateReviewDate,
  type FaqInput,
  type FieldErrors,
  type Result,
} from "./validation";
import {
  validateMustKnow,
  validateVisa,
  type MustKnowInput,
  type ValidMustKnow,
  type ValidVisa,
  type VisaInput,
} from "./travel-info";

export type QualityInput = { title: string; body: string };
/** `recommended` is "true" when ticked. */
export type SeasonInput = { name: string; months: string; note: string; recommended: string };
export type PlaceInput = {
  name: string;
  suggested_stay: string;
  description: string;
  /** The place's photo, a media library id; optional. */
  media_id?: string;
};

/** Raw editor input: every value as typed. */
export type DestinationInput = {
  name: string;
  slug: string;
  summary: string;
  intro: string;
  overview: string;
  pointOfView: string;
  pointOfViewPrinciples: string;
  whenToGoSummary: string;
  heroMediaId: string;
  heroVideoId: string;
  shareMediaId: string;
  displayOrder: string;
  seoTitle: string;
  seoDescription: string;
  lastReviewedAt: string;
  reviewedBy: string;
  qualities: QualityInput[];
  seasons: SeasonInput[];
  places: PlaceInput[];
  faqs: FaqInput[];
  /** Visa rules for Indian passport holders. */
  visa: VisaInput;
  mustKnow: MustKnowInput[];
};

export type ValidDestination = {
  name: string;
  slug: string;
  summary: string;
  /** A detail page is only shown once the intro is written. */
  intro: string | null;
  overview: string[];
  pointOfView: string | null;
  pointOfViewPrinciples: string[];
  whenToGoSummary: string | null;
  heroMediaId: string | null;
  heroVideoId: string | null;
  shareMediaId: string | null;
  displayOrder: number;
  seoTitle: string | null;
  seoDescription: string | null;
  lastReviewedAt: string | null;
  reviewedBy: string | null;
  qualities: { title: string; body: string }[];
  seasons: { name: string; months: string; note: string; recommended: boolean }[];
  places: { name: string; suggestedStay: string; description: string; mediaId: string | null }[];
  faqs: { question: string; answer: string }[];
  visa: ValidVisa;
  mustKnow: ValidMustKnow[];
};

export function validateDestination(
  input: DestinationInput,
  today: Date = new Date(),
): Result<ValidDestination> {
  const errors: FieldErrors = {};
  const req = (field: string, value: string, label: string, max?: number) => {
    const v = value.trim();
    if (!v) errors[field] = `${label} is required.`;
    else if (max && v.length > max) errors[field] = `${label} must be at most ${max} characters.`;
    return v;
  };

  const name = req("name", input.name, "Name", 80);
  const slug = req("slug", input.slug, "Slug", 80);
  if (slug && !SLUG_PATTERN.test(slug)) {
    errors.slug = "Use lowercase letters, numbers and single hyphens, e.g. japan.";
  }
  const summary = req("summary", input.summary, "Summary", 200);

  const displayOrder = input.displayOrder.trim() ? parseWholeNumber(input.displayOrder) : 0;
  if (displayOrder === undefined) errors.displayOrder = "Enter a whole number, e.g. 1.";

  const qualities = input.qualities
    .filter((q) => q.title.trim() || q.body.trim())
    .map((q, i) => {
      if (!q.title.trim()) errors[`qualities.${i}.title`] = "Title is required.";
      if (!q.body.trim()) errors[`qualities.${i}.body`] = "Text is required.";
      return { title: q.title.trim(), body: q.body.trim() };
    });

  const seasons = input.seasons
    .filter((s) => s.name.trim() || s.months.trim() || s.note.trim())
    .map((s, i) => {
      if (!s.name.trim()) errors[`seasons.${i}.name`] = "Name is required.";
      if (!s.months.trim()) errors[`seasons.${i}.months`] = "Months are required.";
      if (!s.note.trim()) errors[`seasons.${i}.note`] = "Note is required.";
      return {
        name: s.name.trim(),
        months: s.months.trim(),
        note: s.note.trim(),
        recommended: s.recommended === "true",
      };
    });

  const places = input.places
    .filter((p) => p.name.trim() || p.suggested_stay.trim() || p.description.trim())
    .map((p, i) => {
      if (!p.name.trim()) errors[`places.${i}.name`] = "Name is required.";
      if (!p.suggested_stay.trim()) errors[`places.${i}.suggested_stay`] = "Stay is required.";
      if (!p.description.trim()) errors[`places.${i}.description`] = "Description is required.";
      return {
        name: p.name.trim(),
        suggestedStay: p.suggested_stay.trim(),
        description: p.description.trim(),
        mediaId: optional(p.media_id ?? ""),
      };
    });

  const faqs = validateFaqs(input.faqs, errors);
  const lastReviewedAt = validateReviewDate(input.lastReviewedAt, errors);
  const visa = validateVisa(input.visa, errors, today);
  const mustKnow = validateMustKnow(input.mustKnow, errors);

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      name,
      slug,
      summary,
      intro: optional(input.intro),
      overview: paragraphs(input.overview),
      pointOfView: optional(input.pointOfView),
      pointOfViewPrinciples: lines(input.pointOfViewPrinciples),
      whenToGoSummary: optional(input.whenToGoSummary),
      heroMediaId: optional(input.heroMediaId),
      heroVideoId: optional(input.heroVideoId),
      shareMediaId: optional(input.shareMediaId),
      displayOrder: displayOrder ?? 0,
      seoTitle: optional(input.seoTitle),
      seoDescription: optional(input.seoDescription),
      lastReviewedAt,
      reviewedBy: optional(input.reviewedBy),
      qualities,
      seasons,
      places,
      faqs,
      visa,
      mustKnow,
    },
  };
}
