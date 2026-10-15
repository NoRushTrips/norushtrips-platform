// Destination template (Phase 7): one dynamic page for every destination.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  DestinationHero,
  DestinationJourneys,
  DestinationKeyQualities,
  DestinationOverview,
  DestinationPlaces,
  DestinationPlanCta,
  DestinationPointOfView,
  DestinationWhenToGo,
} from "@/components/destination/detail/DestinationSections";
import { getDestination, getDestinationSlugs, getRecommendedJourneys } from "@/lib/destinations";

type PageProps = { params: Promise<{ slug: string }> };

// Only known destinations are pre-rendered; anything else is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getDestinationSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const destination = await getDestination((await params).slug);
  if (!destination) return {};
  return { title: destination.name, description: destination.intro };
}

export default async function DestinationPage({ params }: PageProps) {
  const destination = await getDestination((await params).slug);
  if (!destination) notFound();
  const journeys = await getRecommendedJourneys(destination);

  return (
    <>
      <DestinationHero destination={destination} />
      <DestinationOverview destination={destination} />
      <DestinationPointOfView destination={destination} />
      <DestinationKeyQualities destination={destination} />
      <DestinationWhenToGo destination={destination} />
      <DestinationJourneys destination={destination} journeys={journeys} />
      <DestinationPlaces destination={destination} />
      <DestinationPlanCta destination={destination} />
    </>
  );
}
