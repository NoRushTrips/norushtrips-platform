// Ways to Travel template (Phase 8): Family Journeys and Couples & Celebrations only (blueprint §05).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JourneyGrid } from "@/components/journey/JourneyGrid";
import { ClosingCta } from "@/components/site/ClosingCta";
import { HeroTextCta, PrimaryCta } from "@/components/site/Cta";
import { NumberedPoints } from "@/components/site/NumberedPoints";
import { PageIntro, PageSection } from "@/components/site/PageIntro";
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
      <PageIntro
        crumbs={[{ label: "Ways to travel" }, { label: way.title }]}
        title={way.title}
        intro={way.intro}
        image={way.image}
        actions={
          <>
            <PrimaryCta />
            <HeroTextCta href="#journeys">See journeys</HeroTextCta>
          </>
        }
      />

      <PageSection eyebrow="How we pace it" title="Planned around how you travel">
        <NumberedPoints points={way.approach} />
      </PageSection>

      <PageSection
        id="journeys"
        tone="tint"
        title="Good places to start"
        intro="Each one can be shaped around your group, your pace and your priorities."
      >
        <JourneyGrid journeys={journeys} />
      </PageSection>

      <ClosingCta
        eyebrow="Ready when you are"
        title="Take the slow road."
        text="Tell us who is travelling and how you like to travel, and we will shape a journey around you."
        action={<PrimaryCta />}
      />
    </>
  );
}
