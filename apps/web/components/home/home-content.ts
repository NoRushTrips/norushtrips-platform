// Home page content (V1 redesign, docs/05 §2 and §7). The hero line is the V1 home line.
// Journeys come from lib/ data layers; the hero photograph is chosen in the admin.
import type { JourneyImage } from "../journey/types";

export const hero = {
  headline: "Unrushed trips.",
  supporting: "Go to fewer places. Stay longer in each.",
  endHeading: "What if your next trip had no rush?",
  endText:
    "A NoRush trip means several nights in each place, no group to keep up with and no packed schedule. You come home rested, not needing another holiday.",
};

export const philosophy = {
  statement:
    "Ten places in ten days is mostly packing. So we go to fewer. You learn the baker’s hours, the short way to the river, and which bench gets the last sun. Then you go home rested.",
  caption: "Ninh Binh, Vietnam.",
};

/** The founder's own photograph (library P373, location data removed): the postcard, and the hero's fallback. */
export const statementImage: JourneyImage = {
  src: "/images/home/river.jpg",
  alt: "A wide, still river under old trees in Ninh Binh, Vietnam",
};
