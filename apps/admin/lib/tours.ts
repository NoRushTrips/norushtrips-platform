// Tour application service for the admin: form input → domain validation → repository.
// Keeps business rules out of React components (CLAUDE.md request flow).
import { slugify, validateTour, type PublishAction, type TourInput } from "@norush/domain";
import {
  createTourDraft,
  getTourForEdit,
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

/** Moves a tour through the publishing lifecycle (ADR-012). */
export async function changeTourStatus(id: string, action: PublishAction): Promise<FormState> {
  const db = await staffDb();
  return applyPublishAction(action, {
    thing: "tour",
    currentStatus: async () => (await getTourForEdit(db, id))?.status,
    setStatus: (status) => setTourStatus(db, id, status),
  });
}
