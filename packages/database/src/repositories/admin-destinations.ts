// Destination repository for the admin (staff sessions; RLS lets content editors see and edit all
// destinations).
import type {
  MustKnowTopic,
  PublishStatus,
  ValidDestination,
  VisaRequirement,
} from "@norush/domain";
import type { NoRushClient } from "../client";
import { toRepositoryError } from "./errors";

const fail = (action: string, error: Parameters<typeof toRepositoryError>[1]) =>
  toRepositoryError(action, error, "destination");

export type AdminDestinationListItem = {
  id: string;
  slug: string;
  name: string;
  status: PublishStatus;
  displayOrder: number;
  /** Whether the detail page is written (intro present). */
  hasDetail: boolean;
  tourCount: number;
  updatedAt: string;
};

export async function listDestinationsForAdmin(
  client: NoRushClient,
): Promise<AdminDestinationListItem[]> {
  const { data, error } = await client
    .from("destinations")
    .select(
      "id, slug, name, publish_status, display_order, intro, updated_at, tour_destinations(tour_id)",
    )
    .order("display_order")
    .order("name");
  if (error) throw fail("load destinations", error);
  return data.map((d) => ({
    id: d.id,
    slug: d.slug,
    name: d.name,
    status: d.publish_status,
    displayOrder: d.display_order,
    hasDetail: d.intro !== null,
    tourCount: d.tour_destinations.length,
    updatedAt: d.updated_at,
  }));
}

export type AdminDestinationRecord = {
  id: string;
  status: PublishStatus;
  publishedAt: string | null;
  updatedAt: string;
  name: string;
  slug: string;
  summary: string;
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
  /** Visa rules for Indian passport holders. */
  visa: {
    requirement: VisaRequirement | null;
    howToApply: string | null;
    processingTime: string | null;
    cost: string | null;
    officialUrl: string | null;
    checkedAt: string | null;
  };
  mustKnow: { topic: MustKnowTopic; body: string }[];
  /** Tours that list this destination (managed from each tour). */
  tours: { id: string; title: string; isPrimary: boolean }[];
};

export async function getDestinationForEdit(
  client: NoRushClient,
  id: string,
): Promise<AdminDestinationRecord | undefined> {
  const { data, error } = await client
    .from("destinations")
    .select(
      `id, publish_status, published_at, updated_at, name, slug, summary, intro, overview,
      point_of_view, point_of_view_principles, when_to_go_summary, hero_media_id, hero_video_id, share_media_id,
      display_order, seo_title, seo_description, last_reviewed_at, reviewed_by,
      visa_requirement, visa_how_to_apply, visa_processing_time, visa_cost, visa_official_url,
      visa_checked_at,
      destination_qualities(position, title, body),
      destination_seasons(position, name, months, note, recommended),
      destination_places(position, name, suggested_stay, description, media_id),
      faqs(position, question, answer),
      destination_must_know(position, topic, body),
      tour_destinations(is_primary, tour:tours(id, title, journey_number))`,
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw fail("load the destination", error);
  if (!data) return undefined;

  const d = data as unknown as {
    id: string;
    publish_status: PublishStatus;
    published_at: string | null;
    updated_at: string;
    name: string;
    slug: string;
    summary: string;
    intro: string | null;
    overview: string[];
    point_of_view: string | null;
    point_of_view_principles: string[];
    when_to_go_summary: string | null;
    hero_media_id: string | null;
    hero_video_id: string | null;
    share_media_id: string | null;
    display_order: number;
    seo_title: string | null;
    seo_description: string | null;
    last_reviewed_at: string | null;
    reviewed_by: string | null;
    visa_requirement: VisaRequirement | null;
    visa_how_to_apply: string | null;
    visa_processing_time: string | null;
    visa_cost: string | null;
    visa_official_url: string | null;
    visa_checked_at: string | null;
    destination_must_know: { position: number; topic: MustKnowTopic; body: string }[];
    destination_qualities: { position: number; title: string; body: string }[];
    destination_seasons: {
      position: number;
      name: string;
      months: string;
      note: string;
      recommended: boolean;
    }[];
    destination_places: {
      position: number;
      name: string;
      suggested_stay: string;
      description: string;
      media_id: string | null;
    }[];
    faqs: { position: number; question: string; answer: string }[];
    tour_destinations: {
      is_primary: boolean;
      tour: { id: string; title: string; journey_number: number } | null;
    }[];
  };
  const byPosition = <T extends { position: number }>(xs: T[]) =>
    [...xs].sort((a, b) => a.position - b.position);

  return {
    id: d.id,
    status: d.publish_status,
    publishedAt: d.published_at,
    updatedAt: d.updated_at,
    name: d.name,
    slug: d.slug,
    summary: d.summary,
    intro: d.intro,
    overview: d.overview,
    pointOfView: d.point_of_view,
    pointOfViewPrinciples: d.point_of_view_principles,
    whenToGoSummary: d.when_to_go_summary,
    heroMediaId: d.hero_media_id,
    heroVideoId: d.hero_video_id,
    shareMediaId: d.share_media_id,
    displayOrder: d.display_order,
    seoTitle: d.seo_title,
    seoDescription: d.seo_description,
    lastReviewedAt: d.last_reviewed_at,
    reviewedBy: d.reviewed_by,
    qualities: byPosition(d.destination_qualities).map(({ title, body }) => ({ title, body })),
    seasons: byPosition(d.destination_seasons).map(({ name, months, note, recommended }) => ({
      name,
      months,
      note,
      recommended,
    })),
    places: byPosition(d.destination_places).map(
      ({ name, suggested_stay, description, media_id }) => ({
        name,
        suggestedStay: suggested_stay,
        description,
        mediaId: media_id,
      }),
    ),
    faqs: byPosition(d.faqs).map(({ question, answer }) => ({ question, answer })),
    visa: {
      requirement: d.visa_requirement,
      howToApply: d.visa_how_to_apply,
      processingTime: d.visa_processing_time,
      cost: d.visa_cost,
      officialUrl: d.visa_official_url,
      checkedAt: d.visa_checked_at,
    },
    mustKnow: byPosition(d.destination_must_know).map(({ topic, body }) => ({ topic, body })),
    tours: d.tour_destinations
      .filter((td) => td.tour !== null)
      .sort((a, b) => a.tour!.journey_number - b.tour!.journey_number)
      .map((td) => ({ id: td.tour!.id, title: td.tour!.title, isPrimary: td.is_primary })),
  };
}

export type NewDestinationDraft = { name: string; slug: string; summary: string };

/** Creates a draft destination and returns its id. */
export async function createDestinationDraft(
  client: NoRushClient,
  draft: NewDestinationDraft,
): Promise<string> {
  const { data, error } = await client
    .from("destinations")
    .insert({ ...draft, publish_status: "draft" })
    .select("id")
    .single();
  if (error) throw fail("create the destination", error);
  return data.id;
}

/** Saves a validated destination and its children in one transaction (save_destination, ADR-008). */
export async function saveDestination(
  client: NoRushClient,
  id: string,
  destination: ValidDestination,
): Promise<void> {
  const d = destination;
  const { error } = await client.rpc("save_destination", {
    p_id: id,
    p_destination: {
      name: d.name,
      slug: d.slug,
      summary: d.summary,
      intro: d.intro ?? "",
      overview: d.overview,
      point_of_view: d.pointOfView ?? "",
      point_of_view_principles: d.pointOfViewPrinciples,
      when_to_go_summary: d.whenToGoSummary ?? "",
      hero_media_id: d.heroMediaId ?? "",
      hero_video_id: d.heroVideoId ?? "",
      share_media_id: d.shareMediaId ?? "",
      display_order: d.displayOrder,
      seo_title: d.seoTitle ?? "",
      seo_description: d.seoDescription ?? "",
      last_reviewed_at: d.lastReviewedAt ?? "",
      reviewed_by: d.reviewedBy ?? "",
      visa_requirement: d.visa.requirement ?? "",
      visa_how_to_apply: d.visa.howToApply ?? "",
      visa_processing_time: d.visa.processingTime ?? "",
      visa_cost: d.visa.cost ?? "",
      visa_official_url: d.visa.officialUrl ?? "",
      visa_checked_at: d.visa.checkedAt ?? "",
    },
    p_qualities: d.qualities,
    p_seasons: d.seasons,
    p_places: d.places.map((p) => ({
      name: p.name,
      suggested_stay: p.suggestedStay,
      description: p.description,
      media_id: p.mediaId ?? "",
    })),
    p_faqs: d.faqs,
    p_must_know: d.mustKnow,
  });
  if (error) throw fail("save the destination", error);
}

export async function setDestinationStatus(
  client: NoRushClient,
  id: string,
  status: PublishStatus,
): Promise<void> {
  const { error } = await client
    .from("destinations")
    .update({ publish_status: status })
    .eq("id", id);
  if (error) throw fail("change the status", error);
}
