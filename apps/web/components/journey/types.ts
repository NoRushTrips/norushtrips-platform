// Presentation data for the canonical Journey Card (blueprint §06–07; playbook Phase 4).
// A view model, not the domain entity: it is shaped from a published Journey before rendering.
import type { TravelInfo } from "../detail/TravelInfo";

export type JourneyImage = {
  src: string;
  /** Describes the photograph for screen readers. Required. */
  alt: string;
};

/** A hero video; it plays over the hero image, which stays as its poster. */
export type HeroVideo = {
  src: string;
  /** Describes the video for screen readers. */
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
  /** Whether the journey has its own page yet; without one, the card leads to Plan Your Trip. */
  hasPage: boolean;
  /** Sold as private journeys (FIT) on the traveller's dates. */
  isPrivate: boolean;
  /** Sold as group departures on set dates (FIXED_DEPARTURE). */
  isGroup: boolean;
  /** Kinds of journey, e.g. "culture", "nature" (TOUR_TYPES). */
  tourTypes: string[];
  /** The primary destination's slug, for the region filter. */
  destinationSlug?: string;
  /** Months (1–12) read from the best time, for the Travel month filter; empty when unknown. */
  bestMonths: number[];
  /** The indicative "from" price in whole units (e.g. rupees), for the price filter only. */
  price?: { major: number; currency: string };
};

// ── Journey Detail (blueprint §10; playbook Phase 6) ──────────────────────────────

export type RouteStop = {
  place: string;
  nights: number;
  /** Why this stop, in a few words. */
  note?: string;
};

export type ItineraryDay = {
  day: number;
  title: string;
  location: string;
  description: string;
  /** Day details (owner request, 23 December 2026), each optional. */
  subtitle?: string;
  image?: JourneyImage;
  /** As written, e.g. "120 km". */
  distance?: string;
  /** As written, e.g. "4–5 hrs". */
  travelTime?: string;
  /** Metres; the page also shows feet. */
  altitudeM?: number;
  stay?: string;
  /** "B", "L" and "D", in that order. */
  meals: string[];
};

export type JourneyExperience = {
  title: string;
  description: string;
  image?: JourneyImage;
};

export type JourneyStay = {
  /** Descriptive name until real properties are confirmed, e.g. "Ryokan with private onsen". */
  name: string;
  location: string;
  nights: number;
  description: string;
};

/** Money is never floating point: integer minor units (paise, cents) plus an ISO 4217 code. */
export type Money = {
  amountMinor: number;
  currency: string;
};

export type IndicativePrice = {
  from: Money;
  /** e.g. "per person, twin sharing". */
  basis: string;
  note?: string;
};

export type GoodToKnowItem = {
  label: string;
  text: string;
};

export type JourneyDetail = JourneyCardData & {
  heroVideo?: HeroVideo;
  /** Overview paragraphs. */
  summary: string[];
  highlights: string[];
  whyThisJourney: {
    body: string;
    /** Short statements on how the route is paced. */
    pacingPoints: string[];
  };
  route: RouteStop[];
  itinerary: ItineraryDay[];
  experiences: JourneyExperience[];
  stays: JourneyStay[];
  waysToTailor: string[];
  /** Omitted until a price is set. */
  indicativePrice?: IndicativePrice;
  goodToKnow: GoodToKnowItem[];
  /** Visa rules and must-know points of the journey's primary destination, when published. */
  travel?: TravelInfo;
  /** The primary destination's main photo, when published: the postcard in Before you go. */
  destinationImage?: JourneyImage;
  // ── Search & AI discoverability (ADR-011) ──
  /** Who this journey suits, in one sentence. */
  whoItsFor?: string;
  whatsIncluded: string[];
  /** What the price leaves out, e.g. international flights. */
  whatsExcluded: string[];
  faqs: Faq[];
  seo: SeoFields;
  /** ISO date the content was last reviewed. */
  lastReviewedAt?: string;
};

export type Faq = { question: string; answer: string };

/** Optional overrides; pages fall back to their title and description. */
export type SeoFields = { title?: string; description?: string };
