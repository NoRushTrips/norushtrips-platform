// Journey Detail template (Phase 6): one dynamic page for every journey.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { minorDigits } from "@norush/database";
import {
  JourneyAtAGlance,
  JourneyExperiences,
  JourneyHero,
  JourneyHighlights,
  JourneyItinerary,
  JourneyOverview,
  JourneyPlanCta,
  JourneyPriceAndGoodToKnow,
  JourneyRoute,
  JourneyStays,
  JourneyWaysToTailor,
  JourneyWhy,
} from "@/components/journey/detail/JourneyDetailSections";
import { JsonLd } from "@/components/seo/JsonLd";
import { FaqSection } from "@/components/site/FaqSection";
import { getJourney, getJourneySlugs } from "@/lib/journeys";
import { breadcrumbJsonLd, faqJsonLd, journeyJsonLd, pageMetadata } from "@/lib/seo";

type PageProps = { params: Promise<{ slug: string }> };

// Published journeys are pre-rendered at build time. One published later is rendered on its first
// visit and cached until the admin refreshes the site (Phase 10.7); anything else is a 404.

export async function generateStaticParams() {
  return (await getJourneySlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const journey = await getJourney((await params).slug);
  if (!journey) return { title: "Page not found", robots: { index: false } };
  return pageMetadata({
    title: journey.seo.title ?? journey.title,
    description: journey.seo.description ?? journey.shortDescription,
    path: `/journeys/${journey.slug}`,
    image: journey.heroImage,
  });
}

export default async function JourneyPage({ params }: PageProps) {
  const journey = await getJourney((await params).slug);
  if (!journey) notFound();
  const priceDigits = journey.indicativePrice
    ? minorDigits(journey.indicativePrice.from.currency)
    : 0;

  return (
    <>
      <JsonLd data={journeyJsonLd(journey, priceDigits)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Journeys", path: "/journeys" },
          { name: journey.title, path: `/journeys/${journey.slug}` },
        ])}
      />
      <JsonLd data={faqJsonLd(journey.faqs)} />

      <JourneyHero journey={journey} />
      <JourneyAtAGlance journey={journey} />
      <JourneyOverview journey={journey} />
      <JourneyHighlights journey={journey} />
      <JourneyWhy journey={journey} />
      <JourneyRoute journey={journey} />
      <JourneyItinerary journey={journey} />
      <JourneyExperiences journey={journey} />
      <JourneyStays journey={journey} />
      <JourneyWaysToTailor journey={journey} />
      <JourneyPriceAndGoodToKnow journey={journey} />
      <FaqSection faqs={journey.faqs} />
      <JourneyPlanCta journey={journey} />
    </>
  );
}
