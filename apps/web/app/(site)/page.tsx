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
import { mockJourneys } from "@/components/journey/mock-journeys";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <HomeBrandIdea />
      <HomeFeaturedJourneys journeys={mockJourneys} />
      <HomeNoRushWay />
      <HomeDestinations />
      <HomeWaysToTravel />
      <HomeEditorialStatement />
      <HomeAboutTeaser />
      <HomeFinalCta />
    </>
  );
}
