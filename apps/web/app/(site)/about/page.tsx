// About NoRush. Copy is the approved About text from docs/02_NORUSH_BRAND_SYSTEM.md §05.
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@norush/ui";
import { RoadMark } from "@/components/site/BrandLogo";
import { ClosingCta } from "@/components/site/ClosingCta";
import { PrimaryCta } from "@/components/site/Cta";
import { NoRushWaySection } from "@/components/site/NoRushWay";
import { PageIntro } from "@/components/site/PageIntro";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About",
  description:
    "We started NoRush with a simple belief: a good holiday shouldn’t feel like a race from one place to the next.",
};

export default function AboutPage() {
  return (
    <>
      <PageIntro
        crumbs={[{ label: "About" }]}
        title="A good holiday shouldn’t feel like a race."
        intro="We started NoRush with a simple belief: a good holiday shouldn’t feel like a race from one place to the next."
      />

      <section aria-labelledby="about-title" className="border-t border-cloud bg-white py-14 lg:py-20">
        <Container className="grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <h2 id="about-title" className="max-w-[14ch] text-h2 font-title text-balance lg:sticky lg:top-28 lg:self-start">
            That is what NoRush is about.
          </h2>
          <div className="flex max-w-[40em] flex-col gap-5 text-body leading-[1.65] text-ink md:text-[1.0625rem]">
            <p>
              Too often, itineraries are built around how much can be covered — another city,
              another hotel, another transfer, another box ticked. But some of the best parts of
              travel happen when there is enough time to stay a little longer, go beyond the
              obvious, try something properly, or simply enjoy where you are.
            </p>
            <p>
              We recommend journeys that give each destination the time it deserves — not just time
              to see it, but time to experience it. That could mean a food walk, a neighbourhood
              explored on foot, an afternoon with no agenda, a local experience worth travelling
              for, or simply one less hotel change.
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

      <section aria-label="Our line" className="bg-yellow-tint py-20 lg:py-28">
        <Container className="flex flex-col items-center gap-6 text-center">
          <RoadMark className="size-10!" />
          <p className="max-w-[18ch] text-feature font-headline text-balance">NoRush. Time well travelled.</p>
        </Container>
      </section>

      <NoRushWaySection
        aside={
          <Link
            href="/how-norush-is-different"
            className="mt-2 inline-flex min-h-11 items-center gap-1.5 self-start font-semibold transition-colors hover:text-mustard"
          >
            How NoRush trips are different
            <svg viewBox="0 0 8 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-3 w-2">
              <path d="M1.5 1.5l5 5-5 5" />
            </svg>
          </Link>
        }
      />

      <ClosingCta
        title="Take your time."
        text="Start with our recommended journey, then shape it around how you like to travel."
        action={<PrimaryCta />}
      />
    </>
  );
}
