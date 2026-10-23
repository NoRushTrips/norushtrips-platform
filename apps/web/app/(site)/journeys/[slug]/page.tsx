// Journey Detail template (Phase 6): one dynamic page for every journey.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { minorDigits } from "@norush/database";
import { Container } from "@norush/ui";
import {
  JourneyAbout,
  JourneyDetailsIntro,
  JourneyExperiences,
  JourneyGoodToKnow,
  JourneyHero,
  JourneyItinerary,
  JourneyOverview,
  JourneyPlanCta,
  JourneyQuestions,
  JourneyRoute,
  JourneySidebar,
  JourneyStays,
  JourneyWaysToTailor,
  journeySections,
} from "@/components/journey/detail/JourneyDetailSections";
import { JourneySubnav } from "@/components/journey/detail/JourneySubnav";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageTrail } from "@/components/site/PageTrail";
import { getJourney, getJourneySlugs } from "@/lib/journeys";
import { breadcrumbJsonLd, faqJsonLd, journeyJsonLd, pageMetadata } from "@/lib/seo";

type PageProps = { params: Promise<{ slug: string }> };

// Published journeys are pre-rendered at build time. One published later is rendered on its first
// visit and cached until the admin refreshes the site (Phase 10.7); anything else is a 404.

export async function generateStaticParams() {
  return (await getJourneySlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const journey = await getJourney((await params).slug);
  if (!journey) return { title: "Page not found", robots: { index: false } };
  return pageMetadata({
    title: journey.seo.title ?? journey.title,
    description: journey.seo.description ?? journey.shortDescription,
    path: `/journeys/${journey.slug}`,
    image: journey.heroImage,
  });
}

export default async function JourneyPage({ params }: PageProps) {
  const journey = await getJourney((await params).slug);
  if (!journey) notFound();
  const priceDigits = journey.indicativePrice
    ? minorDigits(journey.indicativePrice.from.currency)
    : 0;

  return (
    <>
      <JsonLd data={journeyJsonLd(journey, priceDigits)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Journeys", path: "/journeys" },
          { name: journey.title, path: `/journeys/${journey.slug}` },
        ])}
      />
      <JsonLd data={faqJsonLd(journey.faqs)} />

      <JourneyHero journey={journey} />
      {/* White below the hero (owner decision, 23 October 2026): borders, not colour bands, mark
          the sections. */}
      <div className="bg-white">
        <PageTrail
          crumbs={[{ label: "Journeys", href: "/journeys" }, { label: journey.title }]}
          path={`/journeys/${journey.slug}`}
          title={journey.title}
        />
        <Container className="grid gap-x-12 lg:grid-cols-[minmax(0,1fr)_22rem] xl:gap-x-16">
          <div className="min-w-0 pt-10">
            <JourneyAbout journey={journey} />
            {/* On small screens the price card follows the About card. */}
            <div className="pt-5 lg:hidden">
              <JourneySidebar journey={journey} />
            </div>
            <JourneyDetailsIntro journey={journey} />
            <JourneySubnav sections={journeySections(journey)} />
            <JourneyOverview journey={journey} />
            <JourneyRoute journey={journey} />
            <JourneyItinerary journey={journey} />
            <JourneyExperiences journey={journey} />
            <JourneyStays journey={journey} />
            <JourneyWaysToTailor journey={journey} />
            <JourneyGoodToKnow journey={journey} />
            <JourneyQuestions journey={journey} />
          </div>
          {/* Starts level with the About card; pins below the navigation bar, level with the tabs. */}
          <aside aria-label="Plan this journey" className="hidden pt-10 pb-12 lg:block">
            <div className="sticky top-(--nav-bottom)">
              <JourneySidebar journey={journey} />
            </div>
          </aside>
        </Container>
        <JourneyPlanCta journey={journey} />
      </div>
    </>
  );
}
