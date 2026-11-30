// Home page, V1 redesign (docs/05 §7): the hero, "Why fewer places?", the signature journeys and
// the closing section. Explanations live on their own pages, not here. Stories join when real ones
// exist in the admin.
import Image from "next/image";
import Link from "next/link";
import { Container } from "@norush/ui";
import { JourneyPostcard } from "../journey/JourneyPostcard";
import type { HeroVideo, JourneyCardData, JourneyImage } from "../journey/types";
import { ClosingCta } from "../site/ClosingCta";
import { HeroTextCta, PrimaryCta } from "../site/Cta";
import { FillStatement } from "./FillStatement";
import { JourneyRail } from "./JourneyRail";
import { RoadHero } from "./RoadHero";
import { hero, philosophy, statementImage } from "./home-content";

const eyebrowClass = "text-eyebrow font-semibold tracking-[0.1em] text-pine uppercase";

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
          <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <PrimaryCta />
            <HeroTextCta href="#journeys">Our signature journeys</HeroTextCta>
          </div>
        </>
      }
      end={
        <>
          <h2 className="max-w-[14ch] text-[clamp(2.5rem,6vw,5rem)] leading-none font-bold tracking-[-0.05em]">
            {hero.endHeading}
          </h2>
          <p className="mt-4 max-w-[41ch] text-body-lg text-white">{hero.endText}</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
            <PrimaryCta />
            <HeroTextCta href="#journeys">Our signature journeys</HeroTextCta>
          </div>
        </>
      }
    />
  );
}

/** 2 · Why fewer places? A statement that fills in as you read, beside a postcard. */
export function HomePhilosophy() {
  return (
    <section aria-labelledby="philosophy-title" className="bg-white py-24 lg:py-36">
      <Container className="grid items-center gap-14 md:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-24">
        <div>
          <p className={eyebrowClass}>Our philosophy</p>
          <h2 id="philosophy-title" className="mt-3.5 text-feature font-headline">
            Why fewer places?
          </h2>
          <FillStatement
            text={philosophy.statement}
            className="mt-8 max-w-[30em] text-[clamp(1.45rem,2.5vw,2.15rem)] leading-[1.3] font-semibold tracking-[-0.025em] text-pretty"
          />
          <Link
            href="/how-norush-is-different"
            className="mt-6 inline-flex min-h-11 items-center gap-1.5 font-semibold transition-colors hover:text-mustard"
          >
            How NoRush trips are different
            <svg viewBox="0 0 8 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-3 w-2">
              <path d="M1.5 1.5l5 5-5 5" />
            </svg>
          </Link>
        </div>
        <figure className="relative mx-auto w-full max-w-[26rem] rotate-2 bg-white p-3.5 pb-16 shadow-[0_14px_36px_rgb(14_30_30/0.16)]">
          <span aria-hidden="true" className="absolute -top-4 left-1/2 z-10 h-[2.125rem] w-[7.5rem] -translate-x-1/2 -rotate-4 bg-[rgb(232_224_204/0.85)]" />
          <div className="relative aspect-[4/5] overflow-hidden">
            <Image src={statementImage.src} alt={statementImage.alt} fill sizes="(min-width: 768px) 26rem, 100vw" className="object-cover" />
          </div>
          <figcaption className="absolute bottom-4 left-5 font-hand text-[1.875rem] leading-none text-pine">
            {philosophy.caption}
          </figcaption>
        </figure>
      </Container>
    </section>
  );
}

/** 3 · Our signature journeys: postcard cards in a sideways row. */
export function HomeJourneys({ journeys }: { journeys: JourneyCardData[] }) {
  if (journeys.length === 0) return null;
  return (
    <section id="journeys" aria-labelledby="journeys-title" className="scroll-mt-16 overflow-hidden bg-yellow-tint py-24 lg:py-32">
      <Container className="flex flex-col gap-3.5 pb-8">
        <h2 id="journeys-title" className="text-feature font-headline">
          Our signature journeys.
        </h2>
        <p className="max-w-[44ch] text-body-lg text-ink">
          The nights are already where we think they belong. From there, we shape the route around
          you.
        </p>
      </Container>
      <JourneyRail label="Signature journeys">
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

/** 4 · Closing section */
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
