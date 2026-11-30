// Home page (V1 redesign, docs/05 §7). Journeys come from the database; the hero photograph is
// chosen in the admin.
import type { Metadata } from "next";
import {
  HomeFinalCta,
  HomeHero,
  HomeJourneys,
  HomePhilosophy,
} from "@/components/home/HomeSections";
import { getBusiness } from "@/lib/business";
import { getHomeHero } from "@/lib/home";
import { getFeaturedJourneyCards } from "@/lib/journeys";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [business, heroMedia, featuredJourneys] = await Promise.all([
    getBusiness(),
    getHomeHero(),
    getFeaturedJourneyCards(),
  ]);
  return (
    <>
      <JsonLd data={organizationJsonLd(business)} />
      <JsonLd data={websiteJsonLd()} />
      <HomeHero image={heroMedia.image} video={heroMedia.video} />
      <HomePhilosophy />
      <HomeJourneys journeys={featuredJourneys} />
      <HomeFinalCta />
    </>
  );
}
