// Homepage V1 (Phase 5). Journeys and destinations come from the database (Phase 9).
import type { Metadata } from "next";
import {
  HomeAboutTeaser,
  HomeBrandIdea,
  HomeDestinations,
  HomeEditorialStatement,
  HomeFeaturedJourneys,
  HomeFinalCta,
  HomeHero,
  HomeNoRushWay,
  HomeWaysToTravel,
} from "@/components/home/HomeSections";
import { getDestinationCards } from "@/lib/destinations";
import { getHomeHero } from "@/lib/home";
import { getFeaturedJourneyCards } from "@/lib/journeys";
import { getWaysToTravel } from "@/lib/ways-to-travel";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [heroMedia, featuredJourneys, destinations, waysToTravel] = await Promise.all([
    getHomeHero(),
    getFeaturedJourneyCards(),
    getDestinationCards(),
    getWaysToTravel(),
  ]);
  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <JsonLd data={websiteJsonLd()} />
      <HomeHero image={heroMedia.image} video={heroMedia.video} />
      <HomeBrandIdea />
      <HomeFeaturedJourneys journeys={featuredJourneys} />
      <HomeNoRushWay />
      <HomeDestinations destinations={destinations} />
      <HomeWaysToTravel waysToTravel={waysToTravel} />
      <HomeEditorialStatement />
      <HomeAboutTeaser />
      <HomeFinalCta />
    </>
  );
}
