// Journey Detail template (Phase 6): one dynamic page for every journey.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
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
import { getJourney, getJourneySlugs } from "@/lib/journeys";

type PageProps = { params: Promise<{ slug: string }> };

// Only known journeys are pre-rendered; anything else is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getJourneySlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const journey = await getJourney((await params).slug);
  if (!journey) return {};
  return { title: journey.title, description: journey.shortDescription };
}

export default async function JourneyPage({ params }: PageProps) {
  const journey = await getJourney((await params).slug);
  if (!journey) notFound();

  return (
    <>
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
      <JourneyPlanCta journey={journey} />
    </>
  );
}
