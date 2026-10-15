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
import { getFeaturedJourneyCards } from "@/lib/journeys";

export default async function HomePage() {
  const featuredJourneys = await getFeaturedJourneyCards();
  return (
    <>
      <HomeHero />
      <HomeBrandIdea />
      <HomeFeaturedJourneys journeys={featuredJourneys} />
      <HomeNoRushWay />
      <HomeDestinations />
      <HomeWaysToTravel />
      <HomeEditorialStatement />
      <HomeAboutTeaser />
      <HomeFinalCta />
    </>
  );
}
