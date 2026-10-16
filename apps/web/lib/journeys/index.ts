// Journey data for the public site: reads published Tours from the database (Phase 9) and shapes
// them into the presentation models the pages use. Pages call only these functions.
import {
  getPublishedTourBySlug,
  listPublishedTourCards,
  listPublishedTourSlugs,
  type TourCardRecord,
  type TourDetailRecord,
} from "@norush/database";
import type { JourneyCardData, JourneyDetail, JourneyImage } from "@/components/journey/types";
import { publicDb } from "@/lib/db";

// Shown when a journey has no image yet, so cards and heroes keep their layout.
const FALLBACK_IMAGE: JourneyImage = { src: "/mock/journeys/lake.svg", alt: "" };

function toCard(record: TourCardRecord): JourneyCardData {
  return {
    title: record.title,
    slug: record.slug,
    journeyNumber: record.journeyNumber,
    geography: {
      destination: record.destination?.name ?? record.regions[0] ?? "",
      regions: record.regions,
    },
    duration: record.durationDays,
    paceLabel: record.paceLabel,
    bestSeason: record.bestSeason,
    shortDescription: record.shortDescription,
    pacingSummary: record.pacingSummary,
    heroImage: record.heroImage ?? FALLBACK_IMAGE,
  };
}

function toDetail(record: TourDetailRecord): JourneyDetail {
  return {
    ...toCard(record),
    summary: record.summary,
    highlights: record.highlights,
    whyThisJourney: {
      body: record.whyThisJourney ?? "",
      pacingPoints: record.pacingPoints,
    },
    route: record.routeStops.map((s) => ({
      place: s.place,
      nights: s.nights,
      note: s.note ?? undefined,
    })),
    itinerary: record.itineraryDays.map((d) => ({
      day: d.dayNumber,
      title: d.title,
      location: d.location,
      description: d.description,
    })),
    experiences: record.experiences,
    stays: record.stays,
    waysToTailor: record.waysToTailor,
    indicativePrice: record.indicativePrice && {
      from: record.indicativePrice.from,
      basis: record.indicativePrice.basis ?? "",
      note: record.indicativePrice.note ?? undefined,
    },
    goodToKnow: record.notes.map((n) => ({ label: n.label, text: n.body })),
    whoItsFor: record.whoItsFor ?? undefined,
    whatsIncluded: record.whatsIncluded,
    faqs: record.faqs,
    seo: {
      title: record.seoTitle ?? undefined,
      description: record.seoDescription ?? undefined,
    },
    lastReviewedAt: record.lastReviewedAt ?? undefined,
  };
}

/** A journey's detail page exists once its overview and itinerary are written. */
function hasDetail(record: TourDetailRecord): boolean {
  return record.summary.length > 0 && record.itineraryDays.length > 0;
}

export async function getJourney(slug: string): Promise<JourneyDetail | undefined> {
  const record = await getPublishedTourBySlug(publicDb(), slug);
  return record && hasDetail(record) ? toDetail(record) : undefined;
}

export async function getJourneySlugs(): Promise<string[]> {
  const slugs = await listPublishedTourSlugs(publicDb());
  const withDetail = await Promise.all(
    slugs.map(async (slug) => ((await getJourney(slug)) ? slug : undefined)),
  );
  return withDetail.filter((slug): slug is string => slug !== undefined);
}

/** Every published journey as a card, in journey-number order. */
export async function getJourneyCards(): Promise<JourneyCardData[]> {
  return (await listPublishedTourCards(publicDb())).map(toCard);
}

/** Journeys marked as featured, for the homepage (up to three). */
export async function getFeaturedJourneyCards(): Promise<JourneyCardData[]> {
  const cards = await listPublishedTourCards(publicDb());
  return cards
    .filter((c) => c.featured)
    .slice(0, 3)
    .map(toCard);
}
