// Journey data for the public site: reads published Tours from the database (Phase 9) and shapes
// them into the presentation models the pages use. Pages call only these functions.
import {
  getPublishedDestinationBySlug,
  getPublishedTourBySlug,
  getPublishedTravelInfo,
  listPublishedTourCards,
  minorDigits,
  type TourCardRecord,
  type TourDetailRecord,
} from "@norush/database";
import { bestMonths } from "@norush/domain";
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
    hasPage: record.hasDetail,
    isPrivate: record.sellingModes.includes("FIT"),
    isGroup: record.sellingModes.includes("FIXED_DEPARTURE"),
    tourTypes: record.tourTypes,
    destinationSlug: record.destination?.slug,
    bestMonths: bestMonths(record.bestSeason, record.seasons),
    price: record.priceFrom && {
      major: Math.floor(
        record.priceFrom.amountMinor / 10 ** minorDigits(record.priceFrom.currency),
      ),
      currency: record.priceFrom.currency,
    },
  };
}

function toDetail(record: TourDetailRecord): JourneyDetail {
  return {
    ...toCard(record),
    heroVideo: record.heroVideo,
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
      subtitle: d.subtitle ?? undefined,
      image: d.image,
      distance: d.distance ?? undefined,
      travelTime: d.travelTime ?? undefined,
      altitudeM: d.altitudeM ?? undefined,
      stay: d.stay ?? undefined,
      meals: d.meals,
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
    whatsExcluded: record.whatsExcluded,
    faqs: record.faqs,
    seo: {
      title: record.seoTitle ?? undefined,
      description: record.seoDescription ?? undefined,
    },
    lastReviewedAt: record.lastReviewedAt ?? undefined,
  };
}

export async function getJourney(slug: string): Promise<JourneyDetail | undefined> {
  const record = await getPublishedTourBySlug(publicDb(), slug);
  if (!record?.hasDetail) return undefined;
  if (!record.destination) return toDetail(record);
  // Visa rules, must-know points and a photo come from the primary destination (when published).
  const { slug: destinationSlug } = record.destination;
  const [travel, destination] = await Promise.all([
    getPublishedTravelInfo(publicDb(), destinationSlug),
    getPublishedDestinationBySlug(publicDb(), destinationSlug),
  ]);
  return { ...toDetail(record), travel, destinationImage: destination?.heroImage };
}

/** Slugs of published journeys that have their own page. */
export async function getJourneySlugs(): Promise<string[]> {
  const cards = await listPublishedTourCards(publicDb());
  return cards.filter((c) => c.hasDetail).map((c) => c.slug);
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
