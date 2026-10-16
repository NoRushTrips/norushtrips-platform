// Tour application service for the admin: form input → domain validation → repository.
// Keeps business rules out of React components (CLAUDE.md request flow).
import {
  PUBLISH_ACTIONS,
  slugify,
  validateTour,
  type FieldErrors,
  type PublishAction,
  type TourInput,
} from "@norush/domain";
import {
  RepositoryError,
  createTourDraft,
  getTourForEdit,
  nextJourneyNumber,
  saveTour,
  setTourStatus,
} from "@norush/database";
import { can } from "@norush/auth";
import { requirePermission } from "./staff";
import { staffDb } from "./supabase";

export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: FieldErrors;
};

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "");

function rows<T>(fd: FormData, key: string): T[] {
  try {
    const parsed: unknown = JSON.parse(text(fd, key) || "[]");
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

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
    priceAmount: text(fd, "priceAmount"),
    priceCurrency: text(fd, "priceCurrency"),
    priceBasis: text(fd, "priceBasis"),
    priceNote: text(fd, "priceNote"),
    sellingModes: fd.getAll("sellingModes").map(String),
    featured: fd.get("featured") === "on",
    heroMediaId: text(fd, "heroMediaId"),
    primaryDestinationId: text(fd, "primaryDestinationId"),
    seoTitle: text(fd, "seoTitle"),
    seoDescription: text(fd, "seoDescription"),
    lastReviewedAt: text(fd, "lastReviewedAt"),
    reviewedBy: text(fd, "reviewedBy"),
    route: rows(fd, "route"),
    itinerary: rows(fd, "itinerary"),
    notes: rows(fd, "notes"),
    faqs: rows(fd, "faqs"),
  };
}

function repositoryFailure(error: unknown): FormState {
  if (error instanceof RepositoryError) {
    return error.field
      ? { message: "Please fix the highlighted field.", errors: { [error.field]: error.message } }
      : { message: error.message };
  }
  throw error;
}

/** Validates and saves a tour. */
export async function updateTour(id: string, fd: FormData): Promise<FormState> {
  await requirePermission("content.edit");
  const result = validateTour(tourInputFromForm(fd));
  if (!result.ok) {
    return { message: "Please fix the highlighted fields.", errors: result.errors };
  }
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
  if (!result.ok) return { message: "Please fix the highlighted fields.", errors: result.errors };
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
export async function applyPublishAction(id: string, action: PublishAction): Promise<FormState> {
  const staff = await requirePermission("content.edit");
  const rule = PUBLISH_ACTIONS[action];
  if (rule.adminOnly && !can(staff.roles, "content.publish")) {
    return { message: "Only an ADMIN can do that." };
  }
  const db = await staffDb();
  const tour = await getTourForEdit(db, id);
  if (!tour) return { message: "Tour not found." };
  if (!rule.from.includes(tour.status)) {
    return { message: `A ${tour.status} tour cannot be moved with “${rule.label}”.` };
  }
  try {
    await setTourStatus(db, id, rule.to);
  } catch (error) {
    return repositoryFailure(error);
  }
  return { ok: true, message: `${rule.label}: done.` };
}
