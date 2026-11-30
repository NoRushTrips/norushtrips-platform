// About NoRush: one page with a section menu (owner decision, 30 November 2026), holding what was
// once spread over About and How NoRush trips are different. Copy is the approved About text from
// docs/02_NORUSH_BRAND_SYSTEM.md §05.
import type { Metadata } from "next";
import { Container } from "@norush/ui";
import { SectionTabs } from "@/components/detail/SectionTabs";
import { RoadMark } from "@/components/site/BrandLogo";
import { ClosingCta } from "@/components/site/ClosingCta";
import { PrimaryCta } from "@/components/site/Cta";
import { HowDifferentSection, exampleJourney } from "@/components/site/HowDifferent";
import { NoRushWaySection } from "@/components/site/NoRushWay";
import { PageIntro } from "@/components/site/PageIntro";
import { PhilosophySection } from "@/components/site/Philosophy";
import { SectionEyebrow } from "@/components/site/SectionEyebrow";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About",
  description:
    "We started NoRush with a simple belief: a good holiday shouldn’t feel like a race from one place to the next.",
};

const sections = [
  { id: "philosophy", label: "Our philosophy" },
  { id: "story", label: "Our story" },
  { id: "different", label: "How we’re different" },
  { id: "norush-way", label: "The NoRush Way" },
];

export default async function AboutPage() {
  const journey = await exampleJourney();

  return (
    <>
      <PageIntro
        crumbs={[{ label: "About" }]}
        title="A good holiday shouldn’t feel like a race."
        intro="We started NoRush with a simple belief: a good holiday shouldn’t feel like a race from one place to the next."
        tight
      />

      {/* The section menu pins under the navigation bar through every section below. */}
      <div className="bg-white">
        <Container className="sticky top-(--nav-bottom) z-30">
          <SectionTabs sections={sections} label="About sections" besideSidebar={false} />
        </Container>

        <PhilosophySection id="philosophy" under="menu" />

        <section
          id="story"
          aria-labelledby="story-title"
          className="scroll-mt-[calc(var(--nav-bottom)+var(--subnav-h))] border-t border-cloud bg-white pt-14 lg:pt-20"
        >
          {/* The bottom space is a margin on the right column, inside the grid, so the pinned left side stays until the next section starts (padding would not count). */}
          <Container className="grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
            <div className="flex flex-col gap-3.5 lg:sticky lg:top-[calc(var(--nav-bottom)+var(--subnav-h)+2rem)] lg:self-start">
              <SectionEyebrow>Our story</SectionEyebrow>
              <h2 id="story-title" className="max-w-[14ch] text-h2 font-title text-balance">
                That is what NoRush is about.
              </h2>
            </div>
            <div className="mb-14 flex max-w-[40em] flex-col gap-5 text-body leading-[1.65] text-ink md:text-[1.0625rem] lg:mb-20">
              <p>
                Too often, itineraries are built around how much can be covered — another city,
                another hotel, another transfer, another box ticked. But some of the best parts of
                travel happen when there is enough time to stay a little longer, go beyond the
                obvious, try something properly, or simply enjoy where you are.
              </p>
              <p>
                We recommend journeys that give each destination the time it deserves — not just
                time to see it, but time to experience it. That could mean a food walk, a
                neighbourhood explored on foot, an afternoon with no agenda, a local experience
                worth travelling for, or simply one less hotel change.
              </p>
              <p>
                We don’t believe every trip has to be slow. Some journeys are naturally active,
                ambitious and full of movement. The point is to make that movement worthwhile — and
                not let getting from place to place become the holiday itself.
              </p>
              <p>
                Our journeys begin with how we believe a destination is best experienced, and from
                there, they can be shaped around how you like to travel.
              </p>
            </div>
          </Container>
        </section>

        <section aria-label="Our line" className="bg-yellow-tint py-14 md:py-20 lg:py-28">
          <Container className="flex flex-col items-center gap-6 text-center">
            <RoadMark className="size-10!" />
            <p className="max-w-[18ch] text-feature font-headline text-balance">NoRush. Time well travelled.</p>
          </Container>
        </section>

        <HowDifferentSection id="different" journey={journey} />

        <NoRushWaySection id="norush-way" belowSectionMenu />
      </div>

      <ClosingCta
        title="Take your time."
        text="Start with our recommended journey, then shape it around how you like to travel."
        action={<PrimaryCta />}
      />
    </>
  );
}
