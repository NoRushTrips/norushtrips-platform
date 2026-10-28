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
import { getBusiness } from "@/lib/business";
import { getDestinationCards } from "@/lib/destinations";
import { getHomeHero, getHomeIdea } from "@/lib/home";
import { getFeaturedJourneyCards } from "@/lib/journeys";
import { getWaysToTravel } from "@/lib/ways-to-travel";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [business, heroMedia, idea, featuredJourneys, destinations, waysToTravel] =
    await Promise.all([
      getBusiness(),
      getHomeHero(),
      getHomeIdea(),
      getFeaturedJourneyCards(),
      getDestinationCards(),
      getWaysToTravel(),
    ]);
  return (
    <>
      <JsonLd data={organizationJsonLd(business)} />
      <JsonLd data={websiteJsonLd()} />
      <HomeHero image={heroMedia.image} video={heroMedia.video} />
      <HomeBrandIdea idea={idea} />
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
