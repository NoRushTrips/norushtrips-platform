import type { Metadata } from "next";
import { Container } from "@norush/ui";
import { JourneyFinder } from "@/components/journey/JourneyFinder";
import { ClosingCta } from "@/components/site/ClosingCta";
import { PrimaryCta } from "@/components/site/Cta";
import { EmptyState } from "@/components/site/EmptyState";
import { getJourneyCards } from "@/lib/journeys";

export const metadata: Metadata = {
  alternates: { canonical: "/journeys" },
  title: "Journeys",
  description:
    "Thoughtfully paced journeys, recommended the way we believe each place is best experienced.",
};

// How to find your journey (owner requests, 25 December 2026): a short band that opens the page,
// in place of the page title and lead. DRAFT copy.
const findingSteps = [
  { title: "How you travel", text: "A small group on set dates, or privately on your own dates." },
  { title: "Length and region", text: "The days you have and where you would like to go." },
  { title: "What you love", text: "Culture, nature, food, wildlife or slow stays." },
  { title: "Make it yours", text: "Customise any journey for your group, or plan your own." },
];

export default async function JourneysPage() {
  const journeys = await getJourneyCards();
  return (
    <>
      <section aria-labelledby="page-title" className="bg-white">
        <Container className="flex flex-col gap-5 pt-6 pb-8 lg:pt-8 lg:pb-10">
          <h1
            id="page-title"
            className="text-[1.75rem] leading-tight font-bold tracking-[-0.03em] md:text-[2rem]"
          >
            How to find your journey
          </h1>
          <ol className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
            {findingSteps.map((step, i) => (
              <li key={step.title} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="text-[1.125rem] leading-snug font-bold text-yellow tabular-nums"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="text-[0.9375rem] leading-snug text-ink">
                  <strong className="font-semibold">{step.title}.</strong> {step.text}
                </p>
              </li>
            ))}
          </ol>
        </Container>
      </section>
      <section aria-label="Journeys" className="bg-yellow-tint py-8 lg:py-12">
        <Container>
          {journeys.length > 0 ? (
            <JourneyFinder journeys={journeys} />
          ) : (
            <EmptyState
              title="We are still shaping our journeys."
              text="Tell us where you would like to go and how you like to travel, and we will plan it with you."
            />
          )}
        </Container>
      </section>
      <ClosingCta
        title="Not sure where to start?"
        text="Tell us how you like to travel and we will suggest a journey, or shape one from scratch."
        action={<PrimaryCta />}
      />
    </>
  );
}
