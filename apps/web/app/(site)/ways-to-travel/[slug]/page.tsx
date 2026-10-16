// Ways to Travel template (Phase 8): Family Journeys and Couples & Celebrations only (blueprint §05).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, Section, SectionHeading } from "@norush/ui";
import { JourneyGrid } from "@/components/journey/JourneyGrid";
import { ClosingCta } from "@/components/site/ClosingCta";
import { PrimaryCta, SecondaryCta } from "@/components/site/Cta";
import { NumberedPoints } from "@/components/site/NumberedPoints";
import { PageHero } from "@/components/site/PageHero";
import { getWayToTravel, getWayToTravelJourneys, getWaysToTravel } from "@/lib/ways-to-travel";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getWaysToTravel()).map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const way = await getWayToTravel((await params).slug);
  if (!way) return {};
  return {
    title: way.title,
    description: way.intro,
    alternates: { canonical: `/ways-to-travel/${way.slug}` },
  };
}

export default async function WayToTravelPage({ params }: PageProps) {
  const way = await getWayToTravel((await params).slug);
  if (!way) notFound();
  const journeys = await getWayToTravelJourneys(way);

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Ways to Travel" }, { label: way.title }]}
        eyebrow="Ways to Travel"
        title={way.title}
        intro={way.intro}
        image={way.image}
        actions={
          <>
            <PrimaryCta />
            <SecondaryCta href="#journeys">See journeys</SecondaryCta>
          </>
        }
      />

      <Section tone="white">
        <Container className="flex flex-col gap-12">
          <SectionHeading eyebrow="How we pace it" title="Planned around how you travel" />
          <NumberedPoints points={way.approach} />
        </Container>
      </Section>

      <Section id="journeys" className="scroll-mt-4">
        <Container className="flex flex-col gap-10">
          <SectionHeading
            eyebrow="Recommended journeys"
            title="Good places to start"
            intro="Each one can be shaped around your group, your pace and your priorities."
          />
          <JourneyGrid journeys={journeys} />
        </Container>
      </Section>

      <ClosingCta
        eyebrow={way.title}
        title="Take your time."
        text="Tell us who is travelling and how you like to travel, and we will shape a journey around you."
        action={<PrimaryCta />}
      />
    </>
  );
}
