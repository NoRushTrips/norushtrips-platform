// Journey page (V1 redesign, docs/05 §7): one dynamic page for every journey.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { minorDigits } from "@norush/database";
import {
  JourneyBookingSteps,
  JourneyExperiences,
  JourneyHero,
  JourneyHighlights,
  JourneyInclusions,
  JourneyItinerary,
  JourneyMustKnow,
  JourneyOverview,
  JourneyPacing,
  JourneyPlanCta,
  JourneyQuestions,
  JourneySidebar,
  JourneyVisa,
  journeySections,
} from "@/components/journey/detail/JourneyDetailSections";
import { Band } from "@/components/detail/Band";
import { DetailBody } from "@/components/detail/DetailBody";
import { JsonLd } from "@/components/seo/JsonLd";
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
  const sections = journeySections(journey);
  // A band only for sections with content, so an empty one leaves no gap.
  const shown = new Set([
    ...sections.map((s) => s.id),
    ...(journey.highlights.length > 0 ? ["highlights"] : []),
    ...(journey.whyThisJourney.body || journey.whyThisJourney.pacingPoints.length > 0
      ? ["pacing"]
      : []),
  ]);
  const tone = (id: string) => (shown.has(id) ? ("white" as const) : undefined);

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

      {/* Breadcrumb, title, facts and the gallery (the first focus). */}
      <JourneyHero journey={journey} />
      <div className="bg-white">
        <DetailBody
          about={null}
          tabs={sections}
          tabsLabel="Journey sections"
          sidebar={<JourneySidebar journey={journey} />}
          sidebarLabel="Price and enquiry"
          // After the itinerary the trip card stops and the sections run full width.
          wide={
            <>
              <Band tone={tone("included")}>
                <JourneyInclusions journey={journey} />
              </Band>
              <Band tone={tone("experiences")}>
                <JourneyExperiences journey={journey} />
              </Band>
              <Band tone={tone("visa")}>
                <JourneyVisa journey={journey} />
              </Band>
              <Band tone={tone("must-know")}>
                <JourneyMustKnow journey={journey} />
              </Band>
              <Band tone={tone("pacing")}>
                <JourneyPacing journey={journey} />
              </Band>
              <Band tone={tone("questions")}>
                <JourneyQuestions journey={journey} />
              </Band>
              <Band tone={tone("booking")}>
                <JourneyBookingSteps />
              </Band>
            </>
          }
        >
          <Band tone={tone("overview")}>
            <JourneyOverview journey={journey} />
          </Band>
          <Band tone={tone("highlights")}>
            <JourneyHighlights journey={journey} />
          </Band>
          <Band tone={tone("itinerary")}>
            <JourneyItinerary journey={journey} />
          </Band>
        </DetailBody>
        <JourneyPlanCta journey={journey} />
      </div>
    </>
  );
}
