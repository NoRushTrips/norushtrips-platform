// Presentation data for the canonical Journey Card (blueprint §06–07; playbook Phase 4).
// A view model, not the domain entity: it is shaped from a published Journey before rendering.

export type JourneyImage = {
  src: string;
  /** Describes the photograph for screen readers. Required. */
  alt: string;
};

export type JourneyGeography = {
  /** Country or destination, e.g. "Japan". */
  destination: string;
  /** Regions or places within it, in route order. */
  regions?: string[];
};

export type JourneyCardData = {
  title: string;
  slug: string;
  /** Sequence number shown on the card, e.g. 1 → "01". */
  journeyNumber: number;
  geography: JourneyGeography;
  /** Length of the journey in days. */
  duration: number;
  /** Pace descriptor, e.g. "Easygoing". */
  paceLabel: string;
  /** Best time to travel, e.g. "Spring · Autumn". */
  bestSeason: string;
  /** 2–3 line summary. */
  shortDescription: string;
  /** How the route is paced, e.g. "Tokyo 4N • Hakone 2N • Kyoto 4N". A Rush Score may join this later. */
  pacingSummary: string;
  heroImage: JourneyImage;
};
