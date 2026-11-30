import type { Metadata } from "next";
import { JourneyGrid } from "@/components/journey/JourneyGrid";
import { ClosingCta } from "@/components/site/ClosingCta";
import { PrimaryCta } from "@/components/site/Cta";
import { EmptyState } from "@/components/site/EmptyState";
import { PageIntro, PageSection } from "@/components/site/PageIntro";
import { getJourneyCards } from "@/lib/journeys";

export const metadata: Metadata = {
  alternates: { canonical: "/journeys" },
  title: "Journeys",
  description:
    "Thoughtfully paced journeys, recommended the way we believe each place is best experienced.",
};

export default async function JourneysPage() {
  const journeys = await getJourneyCards();
  return (
    <>
      <PageIntro
        crumbs={[{ label: "Journeys" }]}
        title="Fewer stops. More of each place."
        intro="Each journey is our recommendation for how a destination is best experienced — a starting point you can shape around how you like to travel."
        tight
      />
      <PageSection tone="tint">
        {journeys.length > 0 ? (
          <JourneyGrid journeys={journeys} headingAs="h2" />
        ) : (
          <EmptyState
            title="We are still shaping our journeys."
            text="Tell us where you would like to go and how you like to travel, and we will plan it with you."
          />
        )}
      </PageSection>
      <ClosingCta
        title="Not sure where to start?"
        text="Tell us how you like to travel and we will suggest a journey, or shape one from scratch."
        action={<PrimaryCta />}
      />
    </>
  );
}
