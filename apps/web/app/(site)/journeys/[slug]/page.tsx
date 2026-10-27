// Journey Detail template (Phase 6): one dynamic page for every journey.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { minorDigits } from "@norush/database";
import {
  JourneyAbout,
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
  JourneyStays,
  JourneyVisa,
  journeySections,
} from "@/components/journey/detail/JourneyDetailSections";
import { Band } from "@/components/detail/Band";
import { Reassurances } from "@/components/detail/Reassurances";
import { DetailBody } from "@/components/detail/DetailBody";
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
  const sections = journeySections(journey);
  // All white below the hero (owner decision, 26 October 2026, replacing the Mist/white
  // alternation); bandTones() can bring the alternation back.
  const tone = Object.fromEntries(sections.map((section) => [section.id, "white" as const]));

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
      {/* White below the hero (owner decision, 26 October 2026). */}
      <div className="bg-white">
        <PageTrail
          crumbs={[{ label: "Journeys", href: "/journeys" }, { label: journey.title }]}
          path={`/journeys/${journey.slug}`}
          title={journey.title}
        />
        <DetailBody
          about={<JourneyAbout journey={journey} />}
          tabs={sections}
          tabsLabel="Journey sections"
          // The tabs appear once most of the first section (Highlights) has been read.
          tabsRevealAfter={sections[0] && { sectionId: sections[0].id, share: 0.65 }}
          sidebar={<JourneySidebar journey={journey} />}
          sidebarAfter={<Reassurances />}
          sidebarLabel="Price and enquiry"
          // After the itinerary, the sections run full width and the sidebar stops pinning.
          wide={
            <>
              <Band tone={tone["included"]}>
                <JourneyInclusions journey={journey} />
              </Band>
              <Band tone={tone["experiences"]}>
                <JourneyExperiences journey={journey} />
              </Band>
              <Band tone={tone["stays"]}>
                <JourneyStays journey={journey} />
              </Band>
              <Band tone={tone.visa}>
                <JourneyVisa journey={journey} />
              </Band>
              <Band tone={tone["must-know"]}>
                <JourneyMustKnow journey={journey} />
              </Band>
              <Band tone={tone["pacing"]}>
                <JourneyPacing journey={journey} />
              </Band>
              <Band tone={tone["questions"]}>
                <JourneyQuestions journey={journey} />
              </Band>
            </>
          }
        >
          {/* Most important first (owner decision, 26 October 2026). */}
          {/* The sticky card starts level with the Overview (owner decision, 26 October 2026). */}
          <Band tone="white">
            <JourneyOverview journey={journey} />
          </Band>
          <Band tone={tone.highlights}>
            <JourneyHighlights journey={journey} />
          </Band>
          <Band tone={tone.itinerary}>
            <JourneyItinerary journey={journey} />
          </Band>
        </DetailBody>
        <JourneyPlanCta journey={journey} />
      </div>
    </>
  );
}
