// Tour repository (internal entity: Tour; public name: Journey). Read-only queries for public pages.
// Row Level Security already limits results to published tours; filters here make that explicit.
import type { NoRushClient } from "../client";
import { toImage, type Image } from "../media";
import { decimalToMoney, type Money } from "../money";

const MEDIA = "storage_path, external_url, alt_text";

const CARD_FIELDS = `
  slug, title, journey_number, duration_days, pace_label, best_season, short_description,
  pacing_summary, regions, featured, selling_modes, tour_types,
  hero:media_assets!tours_hero_media_id_fkey(${MEDIA}),
  tour_destinations(is_primary, destination:destinations(name, slug, destination_seasons(name, months)))
`;

export type TourCardRecord = {
  slug: string;
  title: string;
  journeyNumber: number;
  durationDays: number;
  paceLabel: string;
  bestSeason: string;
  shortDescription: string;
  pacingSummary: string;
  regions: string[];
  featured: boolean;
  /** How it is sold: FIT (private), FIXED_DEPARTURE (group departures) or both. */
  sellingModes: string[];
  /** Kinds of journey, for the Journeys page filter. */
  tourTypes: string[];
  /** A journey page exists once its overview and itinerary are written. */
  hasDetail: boolean;
  /** Primary destination, when set. */
  destination?: { name: string; slug: string };
  /** The primary destination's seasons, to read season names in the best time. */
  seasons: { name: string; months: string }[];
  /** The indicative "from" price, when set. */
  priceFrom?: Money;
  heroImage?: Image;
};

export type TourDetailRecord = TourCardRecord & {
  /** Optional video played over the hero image. */
  heroVideo?: Image;
  summary: string[];
  whyThisJourney: string | null;
  pacingPoints: string[];
  highlights: string[];
  waysToTailor: string[];
  whoItsFor: string | null;
  whatsIncluded: string[];
  whatsExcluded: string[];
  indicativePrice?: { from: Money; basis: string | null; note: string | null };
  routeStops: { place: string; nights: number; note: string | null }[];
  itineraryDays: {
    dayNumber: number;
    title: string;
    location: string;
    description: string;
    subtitle: string | null;
    image?: Image;
    distance: string | null;
    travelTime: string | null;
    altitudeM: number | null;
    stay: string | null;
    meals: string[];
  }[];
  notes: { label: string; body: string }[];
  experiences: { title: string; description: string; image?: Image }[];
  stays: { name: string; location: string; nights: number; description: string }[];
  faqs: { question: string; answer: string }[];
  seoTitle: string | null;
  seoDescription: string | null;
  lastReviewedAt: string | null;
};

type CardRow = {
  slug: string;
  title: string;
  journey_number: number;
  duration_days: number;
  pace_label: string;
  best_season: string;
  short_description: string;
  pacing_summary: string;
  regions: string[];
  featured: boolean;
  selling_modes: string[];
  tour_types: string[];
  hero: { storage_path: string | null; external_url: string | null; alt_text: string } | null;
  tour_destinations: {
    is_primary: boolean;
    destination: {
      name: string;
      slug: string;
      destination_seasons: { name: string; months: string }[];
    } | null;
  }[];
  indicative_price_amount?: string | null;
  indicative_price_currency?: string | null;
};

/** A journey page exists once its overview and itinerary are written. */
const hasJourneyPage = (summary: string[], itineraryDays: number) =>
  summary.length > 0 && itineraryDays > 0;

function toCard(client: NoRushClient, row: CardRow, hasDetail: boolean): TourCardRecord {
  const primary = row.tour_destinations.find((td) => td.is_primary)?.destination ?? undefined;
  const price =
    row.indicative_price_amount && row.indicative_price_currency
      ? decimalToMoney(row.indicative_price_amount, row.indicative_price_currency)
      : undefined;
  return {
    slug: row.slug,
    title: row.title,
    journeyNumber: row.journey_number,
    durationDays: row.duration_days,
    paceLabel: row.pace_label,
    bestSeason: row.best_season,
    shortDescription: row.short_description,
    pacingSummary: row.pacing_summary,
    regions: row.regions,
    featured: row.featured,
    sellingModes: row.selling_modes,
    tourTypes: row.tour_types,
    hasDetail,
    destination: primary && { name: primary.name, slug: primary.slug },
    seasons: primary?.destination_seasons ?? [],
    priceFrom: price,
    heroImage: toImage(client, row.hero),
  };
}

function fail(action: string, error: { message: string }): never {
  throw new Error(`Tour repository: ${action} failed: ${error.message}`);
}

/** Published tours as card records, in journey-number order. */
export async function listPublishedTourCards(client: NoRushClient): Promise<TourCardRecord[]> {
  const { data, error } = await client
    .from("tours")
    .select(
      `${CARD_FIELDS}, summary, itinerary_days(count),
      indicative_price_amount::text, indicative_price_currency`,
    )
    .eq("publish_status", "published")
    .order("journey_number");
  if (error) fail("listing tours", error);
  const rows = data as unknown as (CardRow & {
    summary: string[];
    itinerary_days: { count: number }[];
  })[];
  return rows.map((row) =>
    toCard(client, row, hasJourneyPage(row.summary, row.itinerary_days[0]?.count ?? 0)),
  );
}

/** One published tour with all public detail, or undefined. */
export async function getPublishedTourBySlug(
  client: NoRushClient,
  slug: string,
): Promise<TourDetailRecord | undefined> {
  const { data, error } = await client
    .from("tours")
    .select(
      `${CARD_FIELDS},
      hero_video:media_assets!tours_hero_video_id_fkey(${MEDIA}),
      summary, why_this_journey, pacing_points, highlights, ways_to_tailor, who_its_for,
      whats_included, whats_excluded, indicative_price_amount::text, indicative_price_currency,
      indicative_price_basis, indicative_price_note, seo_title, seo_description, last_reviewed_at,
      tour_route_stops(position, place, nights, note),
      itinerary_days(day_number, title, location, description, subtitle, distance, travel_time,
        altitude_m, stay, meals, media:media_assets(${MEDIA})),
      tour_notes(position, label, body),
      tour_experiences(position, experience:experiences(title, description, media:media_assets(${MEDIA}))),
      tour_stays(position, nights, accommodation:accommodations(name, location, description)),
      faqs(position, question, answer)`,
    )
    .eq("publish_status", "published")
    .eq("slug", slug)
    .maybeSingle();
  if (error) fail(`reading tour "${slug}"`, error);
  if (!data) return undefined;

  const row = data as unknown as CardRow & {
    hero_video: CardRow["hero"];
    summary: string[];
    why_this_journey: string | null;
    pacing_points: string[];
    highlights: string[];
    ways_to_tailor: string[];
    who_its_for: string | null;
    whats_included: string[];
    whats_excluded: string[];
    indicative_price_amount: string | null;
    indicative_price_currency: string | null;
    indicative_price_basis: string | null;
    indicative_price_note: string | null;
    seo_title: string | null;
    seo_description: string | null;
    last_reviewed_at: string | null;
    tour_route_stops: { position: number; place: string; nights: number; note: string | null }[];
    itinerary_days: {
      day_number: number;
      title: string;
      location: string;
      description: string;
      subtitle: string | null;
      distance: string | null;
      travel_time: string | null;
      altitude_m: number | null;
      stay: string | null;
      meals: string[];
      media: CardRow["hero"];
    }[];
    tour_notes: { position: number; label: string; body: string }[];
    tour_experiences: {
      position: number;
      experience: {
        title: string;
        description: string;
        media: CardRow["hero"];
      } | null;
    }[];
    tour_stays: {
      position: number;
      nights: number;
      accommodation: { name: string; location: string; description: string } | null;
    }[];
    faqs: { position: number; question: string; answer: string }[];
  };

  const byPosition = <T extends { position: number }>(items: T[]) =>
    [...items].sort((a, b) => a.position - b.position);

  return {
    ...toCard(client, row, hasJourneyPage(row.summary, row.itinerary_days.length)),
    heroVideo: toImage(client, row.hero_video),
    summary: row.summary,
    whyThisJourney: row.why_this_journey,
    pacingPoints: row.pacing_points,
    highlights: row.highlights,
    waysToTailor: row.ways_to_tailor,
    whoItsFor: row.who_its_for,
    whatsIncluded: row.whats_included,
    whatsExcluded: row.whats_excluded,
    indicativePrice:
      row.indicative_price_amount && row.indicative_price_currency
        ? {
            from: decimalToMoney(row.indicative_price_amount, row.indicative_price_currency),
            basis: row.indicative_price_basis,
            note: row.indicative_price_note,
          }
        : undefined,
    routeStops: byPosition(row.tour_route_stops).map(({ place, nights, note }) => ({
      place,
      nights,
      note,
    })),
    itineraryDays: [...row.itinerary_days]
      .sort((a, b) => a.day_number - b.day_number)
      .map((d) => ({
        dayNumber: d.day_number,
        title: d.title,
        location: d.location,
        description: d.description,
        subtitle: d.subtitle,
        image: toImage(client, d.media),
        distance: d.distance,
        travelTime: d.travel_time,
        altitudeM: d.altitude_m,
        stay: d.stay,
        meals: d.meals,
      })),
    notes: byPosition(row.tour_notes).map(({ label, body }) => ({ label, body })),
    experiences: byPosition(row.tour_experiences).flatMap(({ experience }) =>
      experience
        ? [
            {
              title: experience.title,
              description: experience.description,
              image: toImage(client, experience.media),
            },
          ]
        : [],
    ),
    stays: byPosition(row.tour_stays).flatMap(({ nights, accommodation }) =>
      accommodation ? [{ ...accommodation, nights }] : [],
    ),
    faqs: byPosition(row.faqs).map(({ question, answer }) => ({ question, answer })),
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    lastReviewedAt: row.last_reviewed_at,
  };
}
