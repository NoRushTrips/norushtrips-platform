// Presentation data for Destination cards and pages (blueprint §09, §20).
import type { TravelInfo } from "../detail/TravelInfo";
import type { Faq, HeroVideo, JourneyImage, SeoFields } from "../journey/types";

export type DestinationCardData = {
  name: string;
  slug: string;
  /** One line on how NoRush sees this destination. */
  summary: string;
  /** Number of published journeys; omitted when not known. */
  journeyCount?: number;
  image: JourneyImage;
  /** Whether the destination has its own page yet; without one, the card leads to Plan Your Trip. */
  hasPage: boolean;
};

export type DestinationQuality = {
  title: string;
  text: string;
};

export type DestinationSeason = {
  /** e.g. "Spring". */
  name: string;
  /** e.g. "Late March – May". */
  months: string;
  note: string;
  /** NoRush's preferred time to go. */
  recommended?: boolean;
};

export type PlaceWorthTime = {
  name: string;
  /** Suggested stay, e.g. "3–4 nights". */
  suggestedStay: string;
  description: string;
  /** The place's photo; the card keeps a blank photo area without one. */
  image?: JourneyImage;
};

export type DestinationDetail = {
  /** Visa rules and must-know points (owner decisions, 26 October 2026). */
  travel?: TravelInfo;
  name: string;
  slug: string;
  summary: string;
  heroImage: JourneyImage;
  heroVideo?: HeroVideo;
  /** Hero introduction. */
  intro: string;
  /** Overview paragraphs. */
  overview: string[];
  keyQualities: DestinationQuality[];
  whenToGo: {
    summary: string;
    seasons: DestinationSeason[];
  };
  /** Slugs of journeys recommended for this destination, in display order. */
  recommendedJourneySlugs: string[];
  placesWorthTime: PlaceWorthTime[];
  // ── Search & AI discoverability (ADR-011) ──
  faqs: Faq[];
  seo: SeoFields;
  /** ISO date the content was last reviewed. */
  lastReviewedAt?: string;
};
