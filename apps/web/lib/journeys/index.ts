// Journey data access for the public site. Reads mock data today; Phase 9 swaps these
// functions to the repository layer without changing the pages that call them.
import type { JourneyCardData, JourneyDetail } from "@/components/journey/types";
import { cardOnlyJourneys, japanUnhurried } from "./mock-data";

const journeyDetails: JourneyDetail[] = [japanUnhurried];

/** The card fields of a journey. */
export function toJourneyCard(journey: JourneyDetail): JourneyCardData {
  const {
    title,
    slug,
    journeyNumber,
    geography,
    duration,
    paceLabel,
    bestSeason,
    shortDescription,
    pacingSummary,
    heroImage,
  } = journey;
  return {
    title,
    slug,
    journeyNumber,
    geography,
    duration,
    paceLabel,
    bestSeason,
    shortDescription,
    pacingSummary,
    heroImage,
  };
}

export async function getJourney(slug: string): Promise<JourneyDetail | undefined> {
  return journeyDetails.find((j) => j.slug === slug);
}

export async function getJourneySlugs(): Promise<string[]> {
  return journeyDetails.map((j) => j.slug);
}

export async function getFeaturedJourneyCards(): Promise<JourneyCardData[]> {
  return [...journeyDetails.map(toJourneyCard), ...cardOnlyJourneys].sort(
    (a, b) => a.journeyNumber - b.journeyNumber,
  );
}
