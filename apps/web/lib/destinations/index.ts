// Destination data access for the public site. Reads mock data today; Phase 9 swaps these
// functions to the repository layer without changing the pages that call them.
import type { DestinationCardData, DestinationDetail } from "@/components/destination/types";
import type { JourneyCardData } from "@/components/journey/types";
import { getFeaturedJourneyCards } from "@/lib/journeys";
import { cardOnlyDestinations, japan } from "./mock-data";

const destinationDetails: DestinationDetail[] = [japan];

export async function getDestination(slug: string): Promise<DestinationDetail | undefined> {
  return destinationDetails.find((d) => d.slug === slug);
}

export async function getDestinationSlugs(): Promise<string[]> {
  return destinationDetails.map((d) => d.slug);
}

/** Recommended journeys for a destination, as cards, in the destination's chosen order. */
export async function getRecommendedJourneys(
  destination: DestinationDetail,
): Promise<JourneyCardData[]> {
  const cards = await getFeaturedJourneyCards();
  return destination.recommendedJourneySlugs
    .map((slug) => cards.find((c) => c.slug === slug))
    .filter((c): c is JourneyCardData => c !== undefined);
}

/** Destination cards, with journey counts derived from the journeys data. */
export async function getDestinationCards(): Promise<DestinationCardData[]> {
  const journeys = await getFeaturedJourneyCards();
  const countFor = (name: string) =>
    journeys.filter((j) => j.geography.destination === name).length;

  const detailed = destinationDetails.map((d) => ({
    name: d.name,
    slug: d.slug,
    summary: d.summary,
    image: d.heroImage,
  }));
  return [...detailed, ...cardOnlyDestinations].map((card) => {
    const count = countFor(card.name);
    return count > 0 ? { ...card, journeyCount: count } : card;
  });
}
