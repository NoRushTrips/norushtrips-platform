// Destination template (Phase 7): one dynamic page for every destination.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  DestinationAbout,
  DestinationHero,
  DestinationIntro,
  DestinationMustKnow,
  DestinationJourneys,
  DestinationOverview,
  DestinationPlaces,
  DestinationPlanCta,
  DestinationQuestions,
  DestinationVisa,
  DestinationSidebar,
  DestinationWhenToGo,
  destinationSections,
} from "@/components/destination/detail/DestinationSections";
import { Reassurances } from "@/components/detail/Reassurances";
import { DetailBody, DetailIntro } from "@/components/detail/DetailBody";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageTrail } from "@/components/site/PageTrail";
import { getDestination, getDestinationSlugs, getRecommendedJourneys } from "@/lib/destinations";
import { breadcrumbJsonLd, destinationJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";

type PageProps = { params: Promise<{ slug: string }> };

// Published destinations are pre-rendered at build time. One published later is rendered on its first
// visit and cached until the admin refreshes the site (Phase 10.7); anything else is a 404.

export async function generateStaticParams() {
  return (await getDestinationSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const destination = await getDestination((await params).slug);
  if (!destination) return { title: "Page not found", robots: { index: false } };
  return pageMetadata({
    title: destination.seo.title ?? destination.name,
    description: destination.seo.description ?? destination.intro,
    path: `/destinations/${destination.slug}`,
    image: destination.heroImage,
  });
}

export default async function DestinationPage({ params }: PageProps) {
  const destination = await getDestination((await params).slug);
  if (!destination) notFound();
  const journeys = await getRecommendedJourneys(destination);

  return (
    <>
      <JsonLd data={destinationJsonLd(destination)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Destinations", path: "/destinations" },
          { name: destination.name, path: `/destinations/${destination.slug}` },
        ])}
      />
      <JsonLd data={faqJsonLd(destination.faqs)} />

      <DestinationHero destination={destination} />
      {/* White below the hero, as on journey pages: borders, not colour bands, mark sections. */}
      <div className="bg-white">
        <PageTrail
          crumbs={[{ label: "Destinations", href: "/destinations" }, { label: destination.name }]}
          path={`/destinations/${destination.slug}`}
          title={destination.name}
        />
        <DetailBody
          about={<DestinationAbout destination={destination} journeys={journeys} />}
          lead={
            <DetailIntro title="Destination Details">
              <DestinationIntro destination={destination} />
            </DetailIntro>
          }
          tabs={destinationSections(destination)}
          tabsLabel="Destination sections"
          sidebar={<DestinationSidebar destination={destination} journeys={journeys} />}
          sidebarAfter={<Reassurances />}
          sidebarLabel={`Plan a trip to ${destination.name}`}
        >
          <DestinationOverview destination={destination} />
          <DestinationWhenToGo destination={destination} />
          <DestinationJourneys destination={destination} journeys={journeys} />
          <DestinationPlaces destination={destination} />
          <DestinationVisa destination={destination} />
          <DestinationMustKnow destination={destination} />
          <DestinationQuestions destination={destination} />
        </DetailBody>
        <DestinationPlanCta destination={destination} />
      </div>
    </>
  );
}
