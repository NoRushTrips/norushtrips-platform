// Home page (V1 redesign, docs/05 §7). Journeys and stories come from the database; the hero
// photograph and video are chosen in the admin.
import type { Metadata } from "next";
import {
  HomeFinalCta,
  HomeHero,
  HomeJourneys,
  HomePhilosophy,
} from "@/components/home/HomeSections";
import { HomeStories } from "@/components/home/HomeStories";
import { getBusiness } from "@/lib/business";
import { getHomeHero } from "@/lib/home";
import { getFeaturedJourneyCards } from "@/lib/journeys";
import { getStories } from "@/lib/stories";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [business, heroMedia, featuredJourneys, stories] = await Promise.all([
    getBusiness(),
    getHomeHero(),
    getFeaturedJourneyCards(),
    getStories(),
  ]);
  return (
    <>
      <JsonLd data={organizationJsonLd(business)} />
      <JsonLd data={websiteJsonLd()} />
      <HomeHero image={heroMedia.image} video={heroMedia.video} />
      <HomePhilosophy />
      <HomeJourneys journeys={featuredJourneys} />
      {/* Only when published stories exist (docs/05 §7). */}
      <HomeStories stories={stories} />
      <HomeFinalCta />
    </>
  );
}
