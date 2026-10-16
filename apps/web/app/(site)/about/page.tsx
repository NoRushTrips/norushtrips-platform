// About NoRush. Copy is the approved About text from docs/02_NORUSH_BRAND_SYSTEM.md §05.
import type { Metadata } from "next";
import { Container, Heading, Section, Text } from "@norush/ui";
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
        eyebrow="About NoRush"
        title="A good holiday shouldn’t feel like a race."
        intro="We started NoRush with a simple belief: a good holiday shouldn’t feel like a race from one place to the next."
      />

      <Section tone="white">
        <Container className="grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <Heading size="h2">That is what NoRush is about.</Heading>
          <div className="flex flex-col gap-6">
            <Text size="body-lg">
              Too often, itineraries are built around how much can be covered — another city,
              another hotel, another transfer, another box ticked. But some of the best parts of
              travel happen when there is enough time to stay a little longer, go beyond the
              obvious, try something properly, or simply enjoy where you are.
            </Text>
            <Text size="body-lg">
              We recommend journeys that give each destination the time it deserves — not just time
              to see it, but time to experience it. That could mean a food walk, a neighbourhood
              explored on foot, an afternoon with no agenda, a local experience worth travelling
              for, or simply one less hotel change.
            </Text>
            <Text size="body-lg">
              We don’t believe every trip has to be slow. Some journeys are naturally active,
              ambitious and full of movement. The point is to make that movement worthwhile — and
              not let getting from place to place become the holiday itself.
            </Text>
            <Text size="body-lg">
              Our journeys begin with how we believe a destination is best experienced, and from
              there, they can be shaped around how you like to travel.
            </Text>
          </div>
        </Container>
      </Section>

      <Section tone="ink">
        <Container className="flex flex-col items-center gap-6 text-center">
          <span aria-hidden="true" className="text-h1 leading-none text-terracotta">
            “
          </span>
          <p className="max-w-4xl text-h1 font-light">NoRush. Time well travelled.</p>
        </Container>
      </Section>

      <NoRushWaySection />

      <ClosingCta
        title="Take your time."
        text="Start with our recommended journey, then shape it around how you like to travel."
        action={<PrimaryCta />}
      />
    </>
  );
}
