// Homepage content (Phase 5). Approved copy comes from docs/02_NORUSH_BRAND_SYSTEM.md and the
// Phase 5 brief. Journeys, destinations and Ways to Travel come from lib/ data layers.
import type { JourneyImage } from "../journey/types";

export const hero = {
  headline: "Time well travelled.",
  supporting:
    "Thoughtfully paced journeys that give you more time to experience a place — and less reason to rush through it.",
  image: {
    src: "/mock/journeys/lake.svg",
    alt: "Placeholder: a calm lake below mountains",
  } satisfies JourneyImage,
};

/** Placeholder photos for The NoRush Idea, shown until photos are chosen in the admin. */
export const homeIdeaImages = {
  main: {
    src: "/mock/journeys/mountains.svg",
    alt: "Placeholder: a quiet mountain valley",
  } satisfies JourneyImage,
  moments: [
    { src: "/mock/journeys/forest.svg", alt: "Placeholder: a forest path" },
    { src: "/mock/journeys/coast.svg", alt: "Placeholder: a calm stretch of coast" },
    { src: "/mock/journeys/lake.svg", alt: "Placeholder: a still lake" },
  ] satisfies JourneyImage[],
};
