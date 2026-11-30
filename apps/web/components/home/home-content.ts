// Homepage content. The hero is the approved copy; the rest was written in the design-skill run of
// 25 November 2026 (decision log) and is DRAFT.
// Journeys, destinations and Ways to Travel come from lib/ data layers.
import type { JourneyImage } from "../journey/types";

export const hero = {
  headline: "Time well travelled.",
  supporting:
    "Holidays for families and couples, planned with fewer hotel changes and longer stays in each place.",
  image: {
    src: "/mock/journeys/lake.svg",
    alt: "Placeholder: a calm lake below mountains",
  } satisfies JourneyImage,
};

/** The editorial statement's photograph: the founder's own (library P373, location data removed). */
export const statementImage: JourneyImage = {
  src: "/images/home/river.jpg",
  alt: "A wide, still river under old trees in Ninh Binh, Vietnam",
};
