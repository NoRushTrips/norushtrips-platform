// Plan Your Trip (blueprint §11). Entry route A: a blank enquiry. Entry route B: ?journey=<slug>
// from Plan This Journey carries the preselected journey into the enquiry (Phase 11).
import type { Metadata } from "next";
import { Container } from "@norush/ui";
import { NumberedList } from "@/components/detail/NumberedList";
import { SubHeading, TwoToneTitle } from "@/components/detail/SplitSection";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { enquiryFormContext } from "@/lib/enquiry-form";
import { SelectedJourney } from "@/components/enquiry/SelectedJourney";
import { Breadcrumb } from "@/components/site/Breadcrumb";
import { NumberedPoints } from "@/components/site/NumberedPoints";
import { PageSection } from "@/components/site/PageIntro";
import { getJourneyCards } from "@/lib/journeys";

export const metadata: Metadata = {
  alternates: { canonical: "/plan-your-trip" },
  title: "Plan Your Trip",
  description: "Tell us how you like to travel, and we will shape a journey around you.",
};

// DRAFT copy.
const planningSteps = [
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

/** Replaces "We recommend a journey" when the visitor has already chosen one. */
const chosenJourneyStep = {
  title: "We start from your journey",
  text: "Its route, pace and stays are our first idea for you.",
};

type PageProps = {
  searchParams: Promise<{ journey?: string | string[]; customise?: string | string[] }>;
};

export default async function PlanYourTripPage({ searchParams }: PageProps) {
  const { journey: journeyParam, customise: customiseParam } = await searchParams;
  const slug = Array.isArray(journeyParam) ? journeyParam[0] : journeyParam;
  const journeys = await getJourneyCards();
  const selectedJourney = slug ? journeys.find((j) => j.slug === slug) : undefined;
  // "Customise for your group" (owner decision, 25 December 2026): only with a journey chosen.
  const customise = Boolean(selectedJourney) && [customiseParam].flat().includes("1");
  const { renderedAt, months } = enquiryFormContext();
  const steps = planningSteps.map((s, i) => (selectedJourney && i === 1 ? chosenJourneyStep : s));

  return (
    <>
      <section aria-labelledby="page-title" className="bg-white">
        <Container className="pt-5 pb-16 lg:pt-7 lg:pb-24">
          <Breadcrumb items={[{ label: "Plan your trip" }]} />
          <div className="mt-6 lg:mt-8">
            <EnquiryForm
              journeys={journeys.map(({ slug, title }) => ({ slug, title }))}
              months={months}
              renderedAt={renderedAt}
              selectedJourney={
                selectedJourney && { slug: selectedJourney.slug, title: selectedJourney.title }
              }
              customise={customise}
              intro={
                <>
                  <h1 id="page-title">
                    {customise ? (
                      <TwoToneTitle end="for your group.">Customise it</TwoToneTitle>
                    ) : (
                      <TwoToneTitle end="you travel.">Tell us how</TwoToneTitle>
                    )}
                  </h1>
                  <p className="mt-4 max-w-[30em] text-[1.125rem] leading-[1.5] tracking-[-0.01em]">
                    {customise
                      ? "Tell us what you would like to change, and we will shape this journey for your own group."
                      : selectedJourney
                        ? "We will start from this journey and shape it around you."
                        : "Start with one of our journeys or with an idea of your own. We will shape a thoughtfully paced trip around you."}
                  </p>
                </>
              }
              startingPoint={
                selectedJourney ? (
                  <div className="mt-6">
                    <SelectedJourney journey={selectedJourney} />
                  </div>
                ) : (
                  <div className="mt-10 hidden flex-col gap-5 lg:flex">
                    <SubHeading>How it works</SubHeading>
                    <NumberedList
                      items={steps.map((s) => ({ title: s.title, content: <p>{s.text}</p> }))}
                    />
                  </div>
                )
              }
              startingPointSmall={
                selectedJourney && <SelectedJourney journey={selectedJourney} small />
              }
            />
          </div>
        </Container>
      </section>

      {/* Without a journey, laptops show these steps beside the form instead. */}
      <div className={selectedJourney ? undefined : "lg:hidden"}>
        <PageSection>
          <h2>
            <TwoToneTitle end="in four steps.">How it works</TwoToneTitle>
          </h2>
          <NumberedPoints points={steps} />
        </PageSection>
      </div>
    </>
  );
}
