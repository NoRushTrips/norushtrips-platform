// Presentation data for a Destination card (blueprint §20 DestinationCard).
import type { JourneyImage } from "../journey/types";

export type DestinationCardData = {
  name: string;
  slug: string;
  /** One line on how NoRush sees this destination. */
  summary: string;
  /** Number of published journeys; omitted when not known. */
  journeyCount?: number;
  image: JourneyImage;
};
