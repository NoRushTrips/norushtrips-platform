// Destination data for the public site: reads published destinations from the database (Phase 9).
import {
  getPublishedDestinationBySlug,
  getPublishedTravelInfo,
  listPublishedDestinationCards,
  listPublishedDestinationSlugs,
} from "@norush/database";
import type { DestinationCardData, DestinationDetail } from "@/components/destination/types";
import type { JourneyCardData, JourneyImage } from "@/components/journey/types";
import { publicDb } from "@/lib/db";
import { getJourney, getJourneyCards } from "@/lib/journeys";

const FALLBACK_IMAGE: JourneyImage = { src: "/mock/journeys/lake.svg", alt: "" };

export async function getDestination(slug: string): Promise<DestinationDetail | undefined> {
  const [record, travel] = await Promise.all([
    getPublishedDestinationBySlug(publicDb(), slug),
    getPublishedTravelInfo(publicDb(), slug),
  ]);
  if (!record) return undefined;
  return {
    travel,
    name: record.name,
    slug: record.slug,
    summary: record.summary,
    heroImage: record.heroImage ?? FALLBACK_IMAGE,
    heroVideo: record.heroVideo,
    intro: record.intro,
    overview: record.overview,
    keyQualities: record.qualities.map((q) => ({ title: q.title, text: q.body })),
    whenToGo: {
      summary: record.whenToGoSummary ?? "",
      seasons: record.seasons,
    },
    recommendedJourneySlugs: record.tourSlugs,
    placesWorthTime: record.places,
    faqs: record.faqs,
    seo: {
      title: record.seoTitle ?? undefined,
      description: record.seoDescription ?? undefined,
    },
    lastReviewedAt: record.lastReviewedAt ?? undefined,
  };
}

export async function getDestinationSlugs(): Promise<string[]> {
  return listPublishedDestinationSlugs(publicDb());
}

/** Recommended journeys for a destination, as cards, in the destination's chosen order. */
export async function getRecommendedJourneys(
  destination: DestinationDetail,
): Promise<JourneyCardData[]> {
  const cards = await getJourneyCards();
  return destination.recommendedJourneySlugs
    .map((slug) => cards.find((c) => c.slug === slug))
    .filter((c): c is JourneyCardData => c !== undefined);
}

/**
 * The photographs beside the Overview and Before you go. Destinations have no photos of their own
 * besides the hero, so they come from their journeys: experience photos not already on the page,
 * then the journeys' main photos, then the hero. Two different ones whenever there are two.
 */
export async function getSectionImages(
  destination: DestinationDetail,
  journeys: JourneyCardData[],
): Promise<{ overview: JourneyImage; beforeYouGo: JourneyImage }> {
  const details = await Promise.all(journeys.map((j) => getJourney(j.slug)));
  const experiences = details.flatMap((d) => d?.experiences.flatMap((e) => e.image ?? []) ?? []);
  const cards = journeys.map((j) => j.heroImage);
  const hero = destination.heroImage;
  const shown = new Set([hero, ...cards].map((i) => i.src));
  const choices = [
    ...experiences.filter((i) => !shown.has(i.src)),
    ...cards.filter((i) => i.src !== hero.src),
  ];
  const overview = choices[0] ?? hero;
  return { overview, beforeYouGo: choices.find((i) => i.src !== overview.src) ?? hero };
}

/** Destination cards, with journey counts of published tours. */
export async function getDestinationCards(): Promise<DestinationCardData[]> {
  const records = await listPublishedDestinationCards(publicDb());
  return records.map((r) => ({
    name: r.name,
    slug: r.slug,
    summary: r.summary,
    image: r.heroImage ?? FALLBACK_IMAGE,
    hasPage: r.hasDetail,
    ...(r.journeyCount > 0 ? { journeyCount: r.journeyCount } : {}),
  }));
}
