// Search & AI discoverability helpers (Phase 9A, ADR-011): canonical URLs, page metadata and
// schema.org JSON-LD built from structured content.
import type { Metadata } from "next";
import type { DestinationDetail } from "@/components/destination/types";
import type { JourneyDetail, JourneyImage } from "@/components/journey/types";

export const SITE_NAME = "NoRush";
export const SITE_TAGLINE = "Time well travelled.";
export const SITE_DESCRIPTION =
  "NoRush creates thoughtfully paced holidays for travellers who would rather experience a place than simply cover it.";

/**
 * Whether search engines and AI crawlers may index the site (soft launch, owner decision,
 * 27 October 2026). Off unless SITE_INDEXING is "on": robots.txt then disallows everything and
 * every page carries noindex. Read at build time; change it and redeploy.
 */
export function indexingEnabled(): boolean {
  return process.env.SITE_INDEXING === "on";
}

/** Canonical origin, without a trailing slash. */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}

/** Absolute URL for a path or an already-absolute URL. */
export function absoluteUrl(pathOrUrl: string): string {
  return /^https?:\/\//.test(pathOrUrl)
    ? pathOrUrl
    : `${siteUrl()}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  image?: JourneyImage;
};

/** Title, description, canonical URL and share card for a page. */
export function pageMetadata({ title, description, path, image }: PageMetadataInput): Metadata {
  const images = image ? [{ url: absoluteUrl(image.src), alt: image.alt || title }] : undefined;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "website", images },
    twitter: { card: image ? "summary_large_image" : "summary", title, description },
  };
}

// ── JSON-LD ────────────────────────────────────────────────────────────────

type JsonLd = Record<string, unknown>;

const ORG_ID = () => `${siteUrl()}/#organization`;

export function organizationJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": ORG_ID(),
    name: SITE_NAME,
    slogan: SITE_TAGLINE,
    description: SITE_DESCRIPTION,
    url: siteUrl(),
    logo: absoluteUrl("/icon.svg"),
  };
}

export function websiteJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl()}/#website`,
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: siteUrl(),
    publisher: { "@id": ORG_ID() },
    inLanguage: "en",
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqJsonLd(faqs: { question: string; answer: string }[]): JsonLd | undefined {
  if (faqs.length === 0) return undefined;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

/** Money in minor units → schema.org decimal string, without floating-point arithmetic. */
function moneyToDecimalString(amountMinor: number, digits: number): string {
  if (digits === 0) return String(amountMinor);
  const sign = amountMinor < 0 ? "-" : "";
  const abs = String(Math.abs(amountMinor)).padStart(digits + 1, "0");
  return `${sign}${abs.slice(0, -digits)}.${abs.slice(-digits)}`;
}

export function journeyJsonLd(journey: JourneyDetail, priceDigits: number): JsonLd {
  const url = absoluteUrl(`/journeys/${journey.slug}`);
  const price = journey.indicativePrice;
  return {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    "@id": `${url}#trip`,
    name: journey.title,
    description: journey.shortDescription,
    url,
    image: absoluteUrl(journey.heroImage.src),
    touristType: journey.whoItsFor,
    provider: { "@id": ORG_ID() },
    itinerary: {
      "@type": "ItemList",
      numberOfItems: journey.route.length,
      itemListElement: journey.route.map((stop, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Place",
          name: stop.place,
          description: `${stop.nights} ${stop.nights === 1 ? "night" : "nights"}${stop.note ? ` · ${stop.note}` : ""}`,
        },
      })),
    },
    offers: price && {
      "@type": "Offer",
      price: moneyToDecimalString(price.from.amountMinor, priceDigits),
      priceCurrency: price.from.currency,
      description: [price.basis, price.note].filter(Boolean).join(". "),
      url,
      availability: "https://schema.org/InStock",
    },
    ...(journey.lastReviewedAt ? { dateModified: journey.lastReviewedAt } : {}),
  };
}

export function destinationJsonLd(destination: DestinationDetail): JsonLd {
  const url = absoluteUrl(`/destinations/${destination.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    "@id": `${url}#destination`,
    name: destination.name,
    description: destination.intro,
    url,
    image: absoluteUrl(destination.heroImage.src),
    includesAttraction: destination.placesWorthTime.map((p) => ({
      "@type": "Place",
      name: p.name,
      description: p.description,
    })),
    ...(destination.lastReviewedAt ? { dateModified: destination.lastReviewedAt } : {}),
  };
}
