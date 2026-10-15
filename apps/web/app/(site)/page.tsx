// Homepage V1 (Phase 5). Mock structured data until the CMS is connected (Phase 9–10).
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
import { getFeaturedJourneyCards } from "@/lib/journeys";
import { getWaysToTravel } from "@/lib/ways-to-travel";

export default async function HomePage() {
  const [featuredJourneys, destinations, waysToTravel] = await Promise.all([
    getFeaturedJourneyCards(),
    getDestinationCards(),
    getWaysToTravel(),
  ]);
  return (
    <>
      <HomeHero />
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
