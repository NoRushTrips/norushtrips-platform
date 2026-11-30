// Destination template (Phase 7): one dynamic page for every destination.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  DestinationHero,
  DestinationJourneys,
  DestinationMustKnow,
  DestinationOverview,
  DestinationPlaces,
  DestinationPlanCta,
  DestinationQuestions,
  DestinationSidebar,
  DestinationVisa,
  DestinationWhenToGo,
  destinationSections,
} from "@/components/destination/detail/DestinationSections";
import { Band } from "@/components/detail/Band";
import { DetailBody } from "@/components/detail/DetailBody";
import { JsonLd } from "@/components/seo/JsonLd";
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
  const sections = destinationSections(destination);
  // A band only for sections with content, so an empty one leaves no gap.
  const shown = new Set(sections.map((s) => s.id));
  const tone = (id: string) => (shown.has(id) ? ("white" as const) : undefined);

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

      {/* Breadcrumb, title, lead, facts and the photograph. */}
      <DestinationHero destination={destination} journeys={journeys} />
      <div className="bg-white">
        <DetailBody
          about={null}
          tabs={sections}
          tabsLabel="Destination sections"
          sidebar={<DestinationSidebar destination={destination} journeys={journeys} />}
          sidebarLabel={`Plan a trip to ${destination.name}`}
          // After When to go the plan card stops and the sections run full width.
          wide={
            <>
              <Band tone="white">
                <DestinationJourneys destination={destination} journeys={journeys} />
              </Band>
              <Band tone={tone("places")}>
                <DestinationPlaces destination={destination} />
              </Band>
              <Band tone={tone("visa")}>
                <DestinationVisa destination={destination} />
              </Band>
              <Band tone={tone("must-know")}>
                <DestinationMustKnow destination={destination} />
              </Band>
              <Band tone={tone("questions")}>
                <DestinationQuestions destination={destination} />
              </Band>
            </>
          }
        >
          <Band tone="white">
            <DestinationOverview destination={destination} />
          </Band>
          <Band tone={tone("when-to-go")}>
            <DestinationWhenToGo destination={destination} />
          </Band>
        </DetailBody>
        <DestinationPlanCta destination={destination} />
      </div>
    </>
  );
}
