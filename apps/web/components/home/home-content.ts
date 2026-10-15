// Homepage content (Phase 5). Approved copy comes from docs/02_NORUSH_BRAND_SYSTEM.md and the
// Phase 5 brief; items marked MOCK are placeholder data until the CMS is connected.
import type { DestinationCardData } from "../destination/types";
import type { JourneyImage } from "../journey/types";

export const hero = {
  eyebrow: "Thoughtfully paced holidays",
  headline: "Time well travelled.",
  supporting:
    "Thoughtfully paced journeys that give you more time to experience a place — and less reason to rush through it.",
  image: {
    src: "/mock/journeys/lake.svg",
    alt: "Placeholder: a calm lake below mountains",
  } satisfies JourneyImage,
};

/** The NoRush Way (brand system §03). */
export const principles = [
  {
    title: "Thoughtfully paced",
    text: "Enough time in each place, not just enough time to get there.",
  },
  {
    title: "Experience before movement",
    text: "Less unnecessary transit; more room for meaningful experiences and moments.",
  },
  {
    title: "Recommended, not overwhelming",
    text: "We suggest how we believe a destination is best experienced rather than presenting endless options.",
  },
  {
    title: "Flexible where it matters",
    text: "Start with our recommended journey, then shape it around your interests, family, pace or priorities.",
  },
];

/** MOCK destinations. */
export const destinations: DestinationCardData[] = [
  {
    name: "Japan",
    slug: "japan",
    summary: "Fewer bases, longer stays: cities, onsen towns and quiet temple mornings.",
    journeyCount: 1,
    image: { src: "/mock/journeys/mountains.svg", alt: "Placeholder: mountain ridges in mist" },
  },
  {
    name: "Portugal",
    slug: "portugal",
    summary: "Long lunches, small coastal towns and time to stay put.",
    journeyCount: 1,
    image: { src: "/mock/journeys/coast.svg", alt: "Placeholder: coastline with low sun" },
  },
  {
    name: "Scotland",
    slug: "scotland",
    summary: "Island lodges, coastal walks and evenings by the fire.",
    journeyCount: 1,
    image: { src: "/mock/journeys/forest.svg", alt: "Placeholder: wooded hills and a lodge" },
  },
  {
    name: "Switzerland",
    slug: "switzerland",
    summary: "Lakes and mountain villages, reached slowly by train.",
    image: { src: "/mock/journeys/lake.svg", alt: "Placeholder: a calm lake below mountains" },
  },
];

/** Ways to Travel (blueprint §05: only these two). Descriptions are DRAFT copy. */
export const waysToTravel = [
  {
    title: "Family Journeys",
    href: "/ways-to-travel/family",
    text: "Fewer hotel changes and room to breathe between plans, paced for every age in the group.",
    image: { src: "/mock/journeys/coast.svg", alt: "Placeholder: coastline with low sun" },
  },
  {
    title: "Couples & Celebrations",
    href: "/ways-to-travel/couples-celebrations",
    text: "Honeymoons, anniversaries and milestones, with time set aside for the moments that matter.",
    image: { src: "/mock/journeys/forest.svg", alt: "Placeholder: wooded hills and a lodge" },
  },
];
