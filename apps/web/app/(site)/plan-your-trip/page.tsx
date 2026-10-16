// Plan Your Trip (Phase 8 page). The enquiry flow itself — form, Trip Request, CRM — is Phase 11.
// Entry route B (blueprint §11): ?journey=<slug> carries the preselected journey into the flow.
import type { Metadata } from "next";
import { Container, Eyebrow, Section, SectionHeading, Text } from "@norush/ui";
import { JourneyCard } from "@/components/journey/JourneyCard";
import { NumberedPoints } from "@/components/site/NumberedPoints";
import { PageIntro } from "@/components/site/PageIntro";
import { getJourneyCards } from "@/lib/journeys";

export const metadata: Metadata = {
  alternates: { canonical: "/plan-your-trip" },
  title: "Plan Your Trip",
  description: "Tell us how you like to travel, and we will shape a journey around you.",
};

// DRAFT copy.
const steps = [
  {
    title: "Tell us how you travel",
    text: "Who is going, when, and what matters most to you on a holiday.",
  },
  {
    title: "We recommend a journey",
    text: "We start with how we believe the destination is best experienced.",
  },
  {
    title: "Shape it together",
    text: "Adjust the pace, places and stays until it feels right for you.",
  },
  {
    title: "Travel with time to spare",
    text: "We take care of the details so the holiday can be about being there.",
  },
];

type PageProps = { searchParams: Promise<{ journey?: string | string[] }> };

export default async function PlanYourTripPage({ searchParams }: PageProps) {
  const { journey: journeyParam } = await searchParams;
  const slug = Array.isArray(journeyParam) ? journeyParam[0] : journeyParam;
  const selectedJourney = slug ? (await getJourneyCards()).find((j) => j.slug === slug) : undefined;

  return (
    <>
      <PageIntro
        eyebrow="Plan Your Trip"
        title="Tell us how you like to travel."
        intro="Start with one of our journeys or with an idea of your own. We will shape a thoughtfully paced trip around you."
      >
        {selectedJourney && (
          <div className="grid gap-6 lg:grid-cols-[1fr_2fr] lg:items-start">
            <div className="flex flex-col gap-2">
              <Eyebrow as="h2" rule>
                Your starting point
              </Eyebrow>
              <Text muted>
                We will use this journey as the starting point and shape it around you.
              </Text>
            </div>
            <div className="max-w-md">
              <JourneyCard journey={selectedJourney} />
            </div>
          </div>
        )}
      </PageIntro>

      <Section tone="white">
        <Container className="flex flex-col gap-12">
          <SectionHeading eyebrow="How it works" title="From first idea to time well travelled" />
          <NumberedPoints points={steps} />
        </Container>
      </Section>

      <Section>
        <Container>
          {/* Placeholder until the enquiry flow is built in Phase 11. */}
          <div
            role="note"
            className="flex flex-col gap-3 rounded-card border border-dashed border-dusk bg-white p-8"
          >
            <Eyebrow className="text-dusk">Enquiry form · Phase 11</Eyebrow>
            <Text size="body-lg">The enquiry form will appear here.</Text>
            {selectedJourney && (
              <Text muted>Selected journey carried into the form: {selectedJourney.slug}</Text>
            )}
          </div>
        </Container>
      </Section>
    </>
  );
}
