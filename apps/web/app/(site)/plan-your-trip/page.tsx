// Plan Your Trip (blueprint §11). Entry route A: a blank enquiry. Entry route B: ?journey=<slug>
// from Plan This Journey carries the preselected journey into the enquiry (Phase 11).
import type { Metadata } from "next";
import { Container, Eyebrow, Section, SectionHeading, Text } from "@norush/ui";
import { EnquiryForm, type MonthOption } from "@/components/enquiry/EnquiryForm";
import { JourneyPostcard } from "@/components/journey/JourneyPostcard";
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

/** Request-time values for the form: the render time (spam check) and the selectable months. */
function formContext(now = new Date()) {
  return { renderedAt: now.getTime(), months: travelMonths(now) };
}

/** This month and the next 23, for "When would you like to go?". */
function travelMonths(now: Date): MonthOption[] {
  const label = new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return Array.from({ length: 24 }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + i, 1));
    return { value: d.toISOString().slice(0, 7), label: label.format(d) };
  });
}

export default async function PlanYourTripPage({ searchParams }: PageProps) {
  const { journey: journeyParam } = await searchParams;
  const slug = Array.isArray(journeyParam) ? journeyParam[0] : journeyParam;
  const journeys = await getJourneyCards();
  const selectedJourney = slug ? journeys.find((j) => j.slug === slug) : undefined;
  const { renderedAt, months } = formContext();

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
              <Eyebrow as="h2">Your Starting Point</Eyebrow>
              <Text muted>
                We will use this journey as the starting point and shape it around you.
              </Text>
            </div>
            <div className="w-full max-w-[20rem]">
              <JourneyPostcard journey={selectedJourney} sizes="20rem" />
            </div>
          </div>
        )}
      </PageIntro>

      <Section tone="white">
        <Container className="flex flex-col gap-12">
          <SectionHeading eyebrow="How It Works" title="From first idea to time well travelled" />
          <NumberedPoints points={steps} />
        </Container>
      </Section>

      <Section id="enquiry">
        <Container>
          <div className="mx-auto max-w-4xl">
            <EnquiryForm
              journeys={journeys.map(({ slug, title }) => ({ slug, title }))}
              months={months}
              renderedAt={renderedAt}
              selectedJourney={
                selectedJourney && { slug: selectedJourney.slug, title: selectedJourney.title }
              }
            />
          </div>
        </Container>
      </Section>
    </>
  );
}
