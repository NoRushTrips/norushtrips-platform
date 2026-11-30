// Home page, V1 redesign (docs/05 §7): the hero, "Why fewer places?", the signature journeys and
// the closing section. Explanations live on their own pages, not here. Stories join when real ones
// exist in the admin.
import Link from "next/link";
import { Container } from "@norush/ui";
import { DestinationCard } from "../destination/DestinationCard";
import type { DestinationCardData } from "../destination/types";
import { JourneyPostcard } from "../journey/JourneyPostcard";
import type { HeroVideo, JourneyCardData, JourneyImage } from "../journey/types";
import { ClosingCta } from "../site/ClosingCta";
import { PhilosophySection } from "../site/Philosophy";
import { HeroTextCta, PrimaryCta } from "../site/Cta";
import { JourneyRail } from "./JourneyRail";
import { RoadHero } from "./RoadHero";
import { hero, statementImage } from "./home-content";

/**
 * 1 · Hero. The photograph and video are the ones chosen in the admin; the bundled photograph is
 * the fallback.
 */
export function HomeHero({ image, video }: { image?: JourneyImage; video?: HeroVideo }) {
  return (
    <RoadHero
      image={image ?? statementImage}
      video={video}
      intro={
        <>
          <h1 className="text-display font-headline">{hero.headline}</h1>
          <p className="text-[clamp(1.15rem,1.75vw,1.5rem)] leading-snug font-medium tracking-[-0.02em] text-dusk">
            {hero.supporting}
          </p>
          <HeroActions align="center" />
        </>
      }
      end={
        <>
          {/* On phones the headline leads clearly and the text is one short line (owner decision,
              30 November 2026); from 640px, the full paragraph. */}
          <h2 className="max-w-[14ch] text-[3rem] leading-[0.95] font-bold tracking-[-0.055em] sm:text-[clamp(2.5rem,6vw,5rem)] sm:leading-none sm:tracking-[-0.05em]">
            {hero.endHeading}
          </h2>
          <p className="mt-5 max-w-[30ch] text-[1.0625rem] leading-[1.45] text-white/85 sm:hidden">{hero.endTextShort}</p>
          <p className="mt-4 hidden max-w-[41ch] text-body-lg text-white sm:block">{hero.endText}</p>
          <HeroActions align="start" />
        </>
      }
    />
  );
}

/** 2 · Why fewer places? Shared with About (#philosophy). */
export function HomePhilosophy() {
  return <PhilosophySection />;
}

/**
 * The hero's two actions, at their usual sizes. Side by side from 640px, the button first; on
 * phones they stack with the journeys link above the button (owner decision, 30 November 2026).
 */
function HeroActions({ align }: { align: "center" | "start" }) {
  return (
    <div
      className={`flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-2 ${
        align === "center" ? "mt-1.5 items-center sm:justify-center" : "mt-9 items-start sm:mt-7 sm:items-center"
      }`}
    >
      <PrimaryCta />
      <HeroTextCta href="#journeys" className="max-sm:order-first">
        Our signature journeys
      </HeroTextCta>
    </div>
  );
}

/**
 * The small label over every home section's headline (owner decision, 30 November 2026: every
 * section has an eyebrow, a headline and one line), as on "Why fewer places?".
 */
const homeEyebrowClass = "text-eyebrow font-semibold tracking-[0.1em] text-pine uppercase";

/**
 * The heading of a home row of cards: title and lead on the left, the link to the full list on the
 * right (under them on small screens). Shared by destinations and journeys so both read the same.
 */
function RailHead({
  id,
  eyebrow,
  title,
  lead,
  link,
}: {
  id: string;
  eyebrow: string;
  title: string;
  lead: string;
  link: { href: string; label: string };
}) {
  return (
    <Container className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 pb-8">
      <div className="flex flex-col gap-3.5">
        <p className={homeEyebrowClass}>{eyebrow}</p>
        <h2 id={id} className="text-feature font-headline">
          {title}
        </h2>
        <p className="max-w-[44ch] text-body-lg text-ink">{lead}</p>
      </div>
      <Link
        href={link.href}
        className="inline-flex min-h-11 items-center gap-1.5 font-semibold transition-colors hover:text-mustard"
      >
        {link.label}
        <svg viewBox="0 0 8 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-3 w-2">
          <path d="M1.5 1.5l5 5-5 5" />
        </svg>
      </Link>
    </Container>
  );
}

/**
 * 3 · Where would you like to go? Destination postcards in a sideways row, each opening its
 * destination page. Four fit across a large screen; more scroll.
 */
export function HomeDestinations({ destinations }: { destinations: DestinationCardData[] }) {
  if (destinations.length === 0) return null;
  return (
    <section aria-labelledby="destinations-title" className="overflow-hidden border-t border-cloud bg-white py-16 md:py-24 lg:py-32">
      <RailHead
        id="destinations-title"
        eyebrow="Destinations"
        title="Where would you like to go?"
        lead="A small number of places we know well. Pick one to see how we would plan it."
        link={{ href: "/destinations", label: "All destinations" }}
      />
      <JourneyRail label="Destinations" itemName="destinations">
        {destinations.map((d) => (
          <li key={d.slug} className="flex shrink-0 snap-start">
            <DestinationCard
              destination={d}
              imageSizes="(min-width: 1024px) 22vw, 70vw"
              className="w-[clamp(15rem,calc((min(100vw,82rem)-8rem-3.75rem)/4),18.125rem)]"
            />
          </li>
        ))}
      </JourneyRail>
    </section>
  );
}

/** 4 · Our signature journeys: journey cards in a sideways row. */
export function HomeJourneys({ journeys }: { journeys: JourneyCardData[] }) {
  if (journeys.length === 0) return null;
  return (
    <section id="journeys" aria-labelledby="journeys-title" className="scroll-mt-16 overflow-hidden bg-yellow-tint py-16 md:py-24 lg:py-32">
      <RailHead
        id="journeys-title"
        eyebrow="Signature journeys"
        title="Start with a journey we’d take ourselves."
        lead="The nights are already where we think they belong. From there, we shape the route around you."
        link={{ href: "/journeys", label: "All journeys" }}
      />
      <JourneyRail label="Signature journeys" itemName="journeys">
        {journeys.map((j) => (
          <li key={j.slug} className="flex shrink-0 snap-start">
            <JourneyPostcard
              journey={j}
              sizes="(min-width: 768px) 29vw, 80vw"
              className="w-[clamp(16.875rem,29vw,24rem)]"
            />
          </li>
        ))}
      </JourneyRail>
    </section>
  );
}

/** 5 · Closing section */
export function HomeFinalCta() {
  return (
    <ClosingCta
      eyebrow="Ready when you are"
      title="Take the slow road."
      text="Choose where, when and who’s coming. We’ll plan the stays around your pace."
      action={<PrimaryCta />}
    />
  );
}
