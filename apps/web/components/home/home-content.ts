// Homepage content (Phase 5). Approved copy comes from docs/02_NORUSH_BRAND_SYSTEM.md and the
// Phase 5 brief. Journeys, destinations and Ways to Travel come from lib/ data layers.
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
