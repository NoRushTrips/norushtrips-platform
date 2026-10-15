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

export default async function HomePage() {
  const [featuredJourneys, destinations] = await Promise.all([
    getFeaturedJourneyCards(),
    getDestinationCards(),
  ]);
  return (
    <>
      <HomeHero />
      <HomeBrandIdea />
      <HomeFeaturedJourneys journeys={featuredJourneys} />
      <HomeNoRushWay />
      <HomeDestinations destinations={destinations} />
      <HomeWaysToTravel />
      <HomeEditorialStatement />
      <HomeAboutTeaser />
      <HomeFinalCta />
    </>
  );
}
