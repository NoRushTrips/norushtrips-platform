// MOCK DATA (Phases 4–5): used by the component preview and the homepage until the CMS is
// connected. Not real journeys or copy.
import type { JourneyCardData } from "./types";

export const mockJourneys: JourneyCardData[] = [
  {
    title: "Japan, Unhurried",
    slug: "japan-unhurried",
    journeyNumber: 1,
    geography: { destination: "Japan", regions: ["Tokyo", "Hakone", "Kyoto"] },
    duration: 10,
    paceLabel: "Easygoing",
    bestSeason: "Spring · Autumn",
    shortDescription:
      "Three bases instead of six: time for neighbourhood food walks in Tokyo, a slow onsen evening in Hakone and quiet temple mornings in Kyoto.",
    pacingSummary: "Tokyo 4N • Hakone 2N • Kyoto 4N",
    heroImage: { src: "/mock/journeys/mountains.svg", alt: "Placeholder: mountain ridges in mist" },
  },
  {
    title: "Portugal’s Quiet Coast",
    slug: "portugal-quiet-coast",
    journeyNumber: 2,
    geography: { destination: "Portugal", regions: ["Lisbon", "Alentejo"] },
    duration: 9,
    paceLabel: "Relaxed",
    bestSeason: "May – October",
    shortDescription:
      "Lisbon’s hills, then a long stay on the Alentejo coast — markets, long lunches and empty beaches, with no one-night stops.",
    pacingSummary: "2 Bases • No One-Night Stops",
    heroImage: { src: "/mock/journeys/coast.svg", alt: "Placeholder: coastline with low sun" },
  },
  {
    title: "Scotland’s Islands, Slowly",
    slug: "scotland-islands-slowly",
    journeyNumber: 3,
    geography: { destination: "Scotland", regions: ["Skye", "Harris"] },
    duration: 8,
    paceLabel: "Gentle",
    bestSeason: "Late Summer",
    shortDescription:
      "Two island lodges and plenty of time between them: coastal walks, local weavers and evenings by the fire.",
    pacingSummary: "2 Lodges • Longer Stays",
    heroImage: { src: "/mock/journeys/forest.svg", alt: "Placeholder: wooded hills and a lodge" },
  },
];
