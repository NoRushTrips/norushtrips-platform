// Ways to Travel pages (blueprint §05: only Family Journeys and Couples & Celebrations).
import type { JourneyImage } from "../journey/types";

export type WayToTravel = {
  title: string;
  slug: string;
  /** One line used on homepage tiles. */
  summary: string;
  /** Hero introduction. */
  intro: string;
  image: JourneyImage;
  /** How NoRush paces journeys for this kind of traveller. */
  approach: { title: string; text: string }[];
  /**
   * Journeys recommended for this way of travelling, in display order.
   * Interim: how journeys are tagged for Ways to Travel is an open decision (decision log).
   */
  recommendedJourneySlugs: string[];
};
