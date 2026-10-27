// Destination application service for the admin: form input → domain validation → repository.
// Keeps business rules out of React components (CLAUDE.md request flow).
import {
  slugify,
  validateDestination,
  type DestinationInput,
  type PublishAction,
} from "@norush/domain";
import {
  createDestinationDraft,
  getDestinationForEdit,
  saveDestination,
  setDestinationStatus,
} from "@norush/database";
import { invalid, repositoryFailure, rows, text, type FormState } from "./forms";
import { applyPublishAction } from "./publishing";
import { requirePermission } from "./staff";
import { staffDb } from "./supabase";

export function destinationInputFromForm(fd: FormData): DestinationInput {
  return {
    name: text(fd, "name"),
    slug: text(fd, "slug"),
    summary: text(fd, "summary"),
    intro: text(fd, "intro"),
    overview: text(fd, "overview"),
    pointOfView: text(fd, "pointOfView"),
    pointOfViewPrinciples: text(fd, "pointOfViewPrinciples"),
    whenToGoSummary: text(fd, "whenToGoSummary"),
    heroMediaId: text(fd, "heroMediaId"),
    heroVideoId: text(fd, "heroVideoId"),
    shareMediaId: text(fd, "shareMediaId"),
    displayOrder: text(fd, "displayOrder"),
    seoTitle: text(fd, "seoTitle"),
    seoDescription: text(fd, "seoDescription"),
    lastReviewedAt: text(fd, "lastReviewedAt"),
    reviewedBy: text(fd, "reviewedBy"),
    qualities: rows(fd, "qualities"),
    seasons: rows(fd, "seasons"),
    places: rows(fd, "places"),
    faqs: rows(fd, "faqs"),
    visa: {
      requirement: text(fd, "visaRequirement"),
      howToApply: text(fd, "visaHowToApply"),
      processingTime: text(fd, "visaProcessingTime"),
      cost: text(fd, "visaCost"),
      officialUrl: text(fd, "visaOfficialUrl"),
      checkedAt: text(fd, "visaCheckedAt"),
    },
    mustKnow: rows(fd, "mustKnow"),
  };
}

/** Validates and saves a destination. */
export async function updateDestination(id: string, fd: FormData): Promise<FormState> {
  await requirePermission("content.edit");
  const result = validateDestination(destinationInputFromForm(fd));
  if (!result.ok) return invalid(result.errors);
  try {
    await saveDestination(await staffDb(), id, result.value);
  } catch (error) {
    return repositoryFailure(error);
  }
  return { ok: true, message: "Saved." };
}

/** Creates a draft from the short "new destination" form; returns its id or field errors. */
export async function createDestination(fd: FormData): Promise<{ id: string } | FormState> {
  await requirePermission("content.edit");
  const name = text(fd, "name");
  const result = validateDestination({
    ...destinationInputFromForm(new FormData()),
    name,
    slug: text(fd, "slug") || slugify(name),
    summary: text(fd, "summary"),
  });
  if (!result.ok) return invalid(result.errors);
  try {
    const { slug, summary } = result.value;
    return {
      id: await createDestinationDraft(await staffDb(), { name: result.value.name, slug, summary }),
    };
  } catch (error) {
    return repositoryFailure(error);
  }
}

/** Moves a destination through the publishing lifecycle (ADR-012). */
export async function changeDestinationStatus(
  id: string,
  action: PublishAction,
): Promise<FormState> {
  const db = await staffDb();
  return applyPublishAction(action, {
    thing: "destination",
    currentStatus: async () => (await getDestinationForEdit(db, id))?.status,
    setStatus: (status) => setDestinationStatus(db, id, status),
  });
}
