// Tour application service for the admin: form input → domain validation → repository.
// Keeps business rules out of React components (CLAUDE.md request flow).
import {
  copyOfTour,
  slugify,
  validateTour,
  type PublishAction,
  type TourInput,
  type ValidTour,
} from "@norush/domain";
import {
  type AdminTourRecord,
  createTourDraft,
  getTourForEdit,
  listTourSlugs,
  nextJourneyNumber,
  saveTour,
  setTourStatus,
} from "@norush/database";
import { invalid, repositoryFailure, rows, text, type FormState } from "./forms";
import { applyPublishAction } from "./publishing";
import { requirePermission } from "./staff";
import { staffDb } from "./supabase";

export function tourInputFromForm(fd: FormData): TourInput {
  return {
    title: text(fd, "title"),
    slug: text(fd, "slug"),
    journeyNumber: text(fd, "journeyNumber"),
    durationDays: text(fd, "durationDays"),
    paceLabel: text(fd, "paceLabel"),
    bestSeason: text(fd, "bestSeason"),
    shortDescription: text(fd, "shortDescription"),
    pacingSummary: text(fd, "pacingSummary"),
    regions: text(fd, "regions"),
    summary: text(fd, "summary"),
    whyThisJourney: text(fd, "whyThisJourney"),
    pacingPoints: text(fd, "pacingPoints"),
    highlights: text(fd, "highlights"),
    waysToTailor: text(fd, "waysToTailor"),
    whoItsFor: text(fd, "whoItsFor"),
    whatsIncluded: text(fd, "whatsIncluded"),
    whatsExcluded: text(fd, "whatsExcluded"),
    tourTypes: fd.getAll("tourTypes").map(String),
    priceAmount: text(fd, "priceAmount"),
    priceCurrency: text(fd, "priceCurrency"),
    priceBasis: text(fd, "priceBasis"),
    priceNote: text(fd, "priceNote"),
    sellingModes: fd.getAll("sellingModes").map(String),
    featured: fd.get("featured") === "on",
    heroMediaId: text(fd, "heroMediaId"),
    heroVideoId: text(fd, "heroVideoId"),
    primaryDestinationId: text(fd, "primaryDestinationId"),
    seoTitle: text(fd, "seoTitle"),
    seoDescription: text(fd, "seoDescription"),
    lastReviewedAt: text(fd, "lastReviewedAt"),
    reviewedBy: text(fd, "reviewedBy"),
    route: rows(fd, "route"),
    itinerary: rows(fd, "itinerary"),
    notes: rows(fd, "notes"),
    faqs: rows(fd, "faqs"),
    experiences: rows(fd, "experiences"),
    stays: rows(fd, "stays"),
  };
}

/** Validates and saves a tour. */
export async function updateTour(id: string, fd: FormData): Promise<FormState> {
  await requirePermission("content.edit");
  const result = validateTour(tourInputFromForm(fd));
  if (!result.ok) return invalid(result.errors);
  try {
    await saveTour(await staffDb(), id, result.value);
  } catch (error) {
    return repositoryFailure(error);
  }
  return { ok: true, message: "Saved." };
}

/** Creates a draft from the short "new tour" form; returns its id or field errors. */
export async function createTour(fd: FormData): Promise<{ id: string } | FormState> {
  await requirePermission("content.edit");
  const db = await staffDb();
  const title = text(fd, "title");
  // Reuse full validation with the new-tour fields; other fields are filled in later.
  const result = validateTour({
    ...tourInputFromForm(new FormData()),
    title,
    slug: text(fd, "slug") || slugify(title),
    journeyNumber: text(fd, "journeyNumber") || String(await nextJourneyNumber(db)),
    durationDays: text(fd, "durationDays"),
    paceLabel: text(fd, "paceLabel"),
    bestSeason: text(fd, "bestSeason"),
    shortDescription: text(fd, "shortDescription"),
    pacingSummary: text(fd, "pacingSummary"),
    sellingModes: ["FIT"],
  });
  if (!result.ok) return invalid(result.errors);
  try {
    const v = result.value;
    return {
      id: await createTourDraft(db, {
        title: v.title,
        slug: v.slug,
        journeyNumber: v.journeyNumber,
        durationDays: v.durationDays,
        paceLabel: v.paceLabel,
        bestSeason: v.bestSeason,
        shortDescription: v.shortDescription,
        pacingSummary: v.pacingSummary,
      }),
    };
  } catch (error) {
    return repositoryFailure(error);
  }
}

/** A stored tour as the validated shape the repository saves. */
function storedTour(t: AdminTourRecord): ValidTour {
  return {
    title: t.title,
    slug: t.slug,
    journeyNumber: t.journeyNumber,
    durationDays: t.durationDays,
    paceLabel: t.paceLabel,
    bestSeason: t.bestSeason,
    shortDescription: t.shortDescription,
    pacingSummary: t.pacingSummary,
    regions: t.regions,
    summary: t.summary,
    whyThisJourney: t.whyThisJourney,
    pacingPoints: t.pacingPoints,
    highlights: t.highlights,
    waysToTailor: t.waysToTailor,
    whoItsFor: t.whoItsFor,
    whatsIncluded: t.whatsIncluded,
    whatsExcluded: t.whatsExcluded,
    tourTypes: t.tourTypes,
    price:
      t.priceAmount && t.priceCurrency
        ? {
            amount: t.priceAmount,
            currency: t.priceCurrency,
            basis: t.priceBasis,
            note: t.priceNote,
          }
        : null,
    sellingModes: t.sellingModes as ValidTour["sellingModes"],
    featured: t.featured,
    heroMediaId: t.heroMediaId,
    heroVideoId: t.heroVideoId,
    primaryDestinationId: t.primaryDestinationId,
    seoTitle: t.seoTitle,
    seoDescription: t.seoDescription,
    lastReviewedAt: t.lastReviewedAt,
    reviewedBy: t.reviewedBy,
    route: t.route,
    itinerary: t.itinerary,
    notes: t.notes,
    faqs: t.faqs,
    experiences: t.experiences,
    stays: t.stays,
  };
}

/**
 * Duplicates a tour (owner request, 23 December 2026): a new draft with all of its content, which
 * stays off the website until someone publishes it. Returns the copy's id.
 */
export async function duplicateTour(id: string): Promise<{ id: string } | FormState> {
  await requirePermission("content.edit");
  const db = await staffDb();
  const source = await getTourForEdit(db, id);
  if (!source) return { message: "That tour no longer exists." };
  const [journeyNumber, slugs] = await Promise.all([nextJourneyNumber(db), listTourSlugs(db)]);
  const copy = copyOfTour(storedTour(source), { journeyNumber, takenSlugs: new Set(slugs) });
  try {
    // Created as a draft first, then filled with the whole tour in one transaction.
    const copyId = await createTourDraft(db, {
      title: copy.title,
      slug: copy.slug,
      journeyNumber: copy.journeyNumber,
      durationDays: copy.durationDays,
      paceLabel: copy.paceLabel,
      bestSeason: copy.bestSeason,
      shortDescription: copy.shortDescription,
      pacingSummary: copy.pacingSummary,
    });
    await saveTour(db, copyId, copy);
    return { id: copyId };
  } catch (error) {
    return repositoryFailure(error);
  }
}

/** Moves a tour through the publishing lifecycle (ADR-012). */
export async function changeTourStatus(id: string, action: PublishAction): Promise<FormState> {
  const db = await staffDb();
  return applyPublishAction(action, {
    thing: "tour",
    currentStatus: async () => (await getTourForEdit(db, id))?.status,
    setStatus: (status) => setTourStatus(db, id, status),
  });
}
