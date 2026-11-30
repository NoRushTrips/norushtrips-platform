import type { Metadata } from "next";
import { DestinationGrid } from "@/components/destination/DestinationGrid";
import { ClosingCta } from "@/components/site/ClosingCta";
import { PrimaryCta } from "@/components/site/Cta";
import { EmptyState } from "@/components/site/EmptyState";
import { PageIntro, PageSection } from "@/components/site/PageIntro";
import { getDestinationCards } from "@/lib/destinations";

export const metadata: Metadata = {
  alternates: { canonical: "/destinations" },
  title: "Destinations",
  description: "Places worth staying longer, and how we think each one is best experienced.",
};

export default async function DestinationsPage() {
  const destinations = await getDestinationCards();
  return (
    <>
      <PageIntro
        crumbs={[{ label: "Destinations" }]}
        title="Places worth staying longer."
        intro="Not a directory of everywhere — a small number of places we know well, and how we think each one is worth experiencing."
        tight
      />
      <PageSection tone="tint">
        {destinations.length > 0 ? (
          <DestinationGrid destinations={destinations} headingAs="h2" />
        ) : (
          <EmptyState
            title="We are still choosing our destinations."
            text="Tell us where you would like to go and we will tell you how we would do it."
          />
        )}
      </PageSection>
      <ClosingCta
        title="Take your time."
        text="Start with our recommended journey, then shape it around how you like to travel."
        action={<PrimaryCta />}
      />
    </>
  );
}
