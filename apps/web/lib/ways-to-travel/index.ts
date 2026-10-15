// Ways to Travel data access. Reads mock data today; Phase 9 swaps in the repository layer.
import type { JourneyCardData } from "@/components/journey/types";
import type { WayToTravel } from "@/components/ways-to-travel/types";
import { getJourneyCards } from "@/lib/journeys";
import { waysToTravel } from "./mock-data";

export async function getWaysToTravel(): Promise<WayToTravel[]> {
  return waysToTravel;
}

export async function getWayToTravel(slug: string): Promise<WayToTravel | undefined> {
  return waysToTravel.find((w) => w.slug === slug);
}

export async function getWayToTravelJourneys(way: WayToTravel): Promise<JourneyCardData[]> {
  const cards = await getJourneyCards();
  return way.recommendedJourneySlugs
    .map((slug) => cards.find((c) => c.slug === slug))
    .filter((c): c is JourneyCardData => c !== undefined);
}
