// Destination repository. Read-only queries for public pages (RLS limits results to published rows).
import type { MustKnowTopic, VisaRequirement } from "@norush/domain";
import type { NoRushClient } from "../client";
import { toImage, type Image } from "../media";

const MEDIA = "storage_path, external_url, alt_text";

export type DestinationCardRecord = {
  slug: string;
  name: string;
  summary: string;
  heroImage?: Image;
  /** Whether a detail page has been written (intro present). */
  hasDetail: boolean;
  /** Number of published tours that list this destination. */
  journeyCount: number;
};

export type DestinationDetailRecord = {
  slug: string;
  name: string;
  summary: string;
  intro: string;
  heroImage?: Image;
  /** Optional video played over the hero image. */
  heroVideo?: Image;
  overview: string[];
  pointOfView: string | null;
  pointOfViewPrinciples: string[];
  whenToGoSummary: string | null;
  qualities: { title: string; body: string }[];
  seasons: { name: string; months: string; note: string; recommended: boolean }[];
  /** `image`: the place's photo, when one is chosen in the admin. */
  places: { name: string; suggestedStay: string; description: string; image?: Image }[];
  /** Slugs of published tours for this destination, in the destination's order. */
  tourSlugs: string[];
  faqs: { question: string; answer: string }[];
  seoTitle: string | null;
  seoDescription: string | null;
  lastReviewedAt: string | null;
};

type MediaRow = {
  storage_path: string | null;
  external_url: string | null;
  alt_text: string;
} | null;

function fail(action: string, error: { message: string }): never {
  throw new Error(`Destination repository: ${action} failed: ${error.message}`);
}

const byPosition = <T extends { position: number }>(items: T[]) =>
  [...items].sort((a, b) => a.position - b.position);

export async function listPublishedDestinationCards(
  client: NoRushClient,
): Promise<DestinationCardRecord[]> {
  const { data, error } = await client
    .from("destinations")
    .select(
      `slug, name, summary, intro, display_order,
      hero:media_assets!destinations_hero_media_id_fkey(${MEDIA}),
      tour_destinations(tour_id)`,
    )
    .eq("publish_status", "published")
    .order("display_order")
    .order("name");
  if (error) fail("listing destinations", error);
  const rows = data as unknown as {
    slug: string;
    name: string;
    summary: string;
    intro: string | null;
    hero: MediaRow;
    tour_destinations: { tour_id: string }[];
  }[];
  // tour_destinations rows are only visible for published tours (RLS), so this counts published tours.
  return rows.map((row) => ({
    slug: row.slug,
    name: row.name,
    summary: row.summary,
    heroImage: toImage(client, row.hero),
    hasDetail: row.intro !== null,
    journeyCount: row.tour_destinations.length,
  }));
}

export async function getPublishedDestinationBySlug(
  client: NoRushClient,
  slug: string,
): Promise<DestinationDetailRecord | undefined> {
  const { data, error } = await client
    .from("destinations")
    .select(
      `slug, name, summary, intro, overview, point_of_view, point_of_view_principles,
      when_to_go_summary, seo_title, seo_description, last_reviewed_at,
      hero:media_assets!destinations_hero_media_id_fkey(${MEDIA}),
      hero_video:media_assets!destinations_hero_video_id_fkey(${MEDIA}),
      destination_qualities(position, title, body),
      destination_seasons(position, name, months, note, recommended),
      destination_places(position, name, suggested_stay, description, media:media_assets(${MEDIA})),
      tour_destinations(position, tour:tours(slug, journey_number)),
      faqs(position, question, answer)`,
    )
    .eq("publish_status", "published")
    .eq("slug", slug)
    .maybeSingle();
  if (error) fail(`reading destination "${slug}"`, error);
  if (!data) return undefined;

  const row = data as unknown as {
    slug: string;
    name: string;
    summary: string;
    intro: string | null;
    overview: string[];
    point_of_view: string | null;
    point_of_view_principles: string[];
    when_to_go_summary: string | null;
    seo_title: string | null;
    seo_description: string | null;
    last_reviewed_at: string | null;
    hero: MediaRow;
    hero_video: MediaRow;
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
      media: MediaRow;
    }[];
    tour_destinations: {
      position: number;
      tour: { slug: string; journey_number: number } | null;
    }[];
    faqs: { position: number; question: string; answer: string }[];
  };
  if (row.intro === null) return undefined;

  return {
    slug: row.slug,
    name: row.name,
    summary: row.summary,
    intro: row.intro,
    heroImage: toImage(client, row.hero),
    heroVideo: toImage(client, row.hero_video),
    overview: row.overview,
    pointOfView: row.point_of_view,
    pointOfViewPrinciples: row.point_of_view_principles,
    whenToGoSummary: row.when_to_go_summary,
    qualities: byPosition(row.destination_qualities).map(({ title, body }) => ({ title, body })),
    seasons: byPosition(row.destination_seasons).map(({ name, months, note, recommended }) => ({
      name,
      months,
      note,
      recommended,
    })),
    places: byPosition(row.destination_places).map(
      ({ name, suggested_stay, description, media }) => ({
        name,
        suggestedStay: suggested_stay,
        description,
        image: toImage(client, media),
      }),
    ),
    tourSlugs: [...row.tour_destinations]
      .filter((td) => td.tour !== null)
      .sort((a, b) => a.position - b.position || a.tour!.journey_number - b.tour!.journey_number)
      .map((td) => td.tour!.slug),
    faqs: byPosition(row.faqs).map(({ question, answer }) => ({ question, answer })),
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    lastReviewedAt: row.last_reviewed_at,
  };
}

/** Slugs of published destinations that have a detail page. */
/** Visa rules (for Indian passport holders) and must-know points of a destination. */
export type TravelInfoRecord = {
  visa: {
    requirement: VisaRequirement | null;
    howToApply: string | null;
    processingTime: string | null;
    cost: string | null;
    officialUrl: string | null;
    checkedAt: string | null;
  };
  mustKnow: { topic: MustKnowTopic; body: string }[];
};

/**
 * A published destination's visa rules and must-know points, for its own page and its journeys.
 * Undefined when the destination is not published.
 */
export async function getPublishedTravelInfo(
  client: NoRushClient,
  slug: string,
): Promise<TravelInfoRecord | undefined> {
  const { data, error } = await client
    .from("destinations")
    .select(
      `visa_requirement, visa_how_to_apply, visa_processing_time, visa_cost, visa_official_url,
      visa_checked_at, destination_must_know(position, topic, body)`,
    )
    .eq("publish_status", "published")
    .eq("slug", slug)
    .maybeSingle();
  if (error) fail(`reading travel information for "${slug}"`, error);
  if (!data) return undefined;
  return {
    visa: {
      requirement: data.visa_requirement,
      howToApply: data.visa_how_to_apply,
      processingTime: data.visa_processing_time,
      cost: data.visa_cost,
      officialUrl: data.visa_official_url,
      checkedAt: data.visa_checked_at,
    },
    mustKnow: byPosition(data.destination_must_know).map(({ topic, body }) => ({ topic, body })),
  };
}

export async function listPublishedDestinationSlugs(client: NoRushClient): Promise<string[]> {
  const { data, error } = await client
    .from("destinations")
    .select("slug")
    .eq("publish_status", "published")
    .not("intro", "is", null);
  if (error) fail("listing destination slugs", error);
  return data.map((row) => row.slug);
}
