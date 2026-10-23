// Homepage V1 sections, in the approved order (playbook Phase 5). Layout follows direction C4.
import Image from "next/image";
import Link from "next/link";
import {
  Container,
  Eyebrow,
  Heading,
  Section,
  SectionHeading,
  Text,
  textLinkClasses,
} from "@norush/ui";
import { DestinationGrid } from "../destination/DestinationGrid";
import type { DestinationCardData } from "../destination/types";
import { JourneyGrid } from "../journey/JourneyGrid";
import type { HeroVideo, JourneyCardData, JourneyImage } from "../journey/types";
import { ClosingCta } from "../site/ClosingCta";
import { HeroTextCta, PrimaryCta, SecondaryCta } from "../site/Cta";
import { NoRushWaySection } from "../site/NoRushWay";
import { CardPhotoShade } from "../site/CardPhotoShade";
import { PageHero } from "../site/PageHero";
import type { WayToTravel } from "../ways-to-travel/types";
import { hero } from "./home-content";

/** 1 · Hero. The image and video are chosen in the admin; the bundled image is the fallback. */
export function HomeHero({ image, video }: { image?: JourneyImage; video?: HeroVideo }) {
  return (
    <PageHero
      title={hero.headline}
      intro={hero.supporting}
      image={image ?? hero.image}
      video={video}
      statement
      actions={
        <>
          <PrimaryCta />
          <HeroTextCta href="/journeys">Explore journeys</HeroTextCta>
        </>
      }
    />
  );
}

/** 2 · Brand idea */
export function HomeBrandIdea() {
  return (
    <Section tone="white">
      <Container className="grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div className="flex flex-col gap-4">
          <Eyebrow>The NoRush Idea</Eyebrow>
          <Heading size="h2">More time where it matters.</Heading>
        </div>
        <div className="flex flex-col gap-5">
          <Text size="body-lg">
            NoRush creates thoughtfully paced holidays for travellers who would rather experience a
            place than simply cover it. We recommend journeys that give each destination the time it
            deserves, with the flexibility to shape them around how you like to travel.
          </Text>
          <Text muted>
            The goal is not simply to see fewer places. The goal is to use holiday time better.
          </Text>
        </div>
      </Container>
    </Section>
  );
}

/** 3 · Featured Journeys — reuses the canonical JourneyCard. */
export function HomeFeaturedJourneys({ journeys }: { journeys: JourneyCardData[] }) {
  if (journeys.length === 0) return null;
  return (
    <Section>
      <Container className="flex flex-col gap-12">
        <SectionHeading
          eyebrow="Featured Journeys"
          title={
            <>
              Fewer stops. More of each place<span className="text-terracotta">.</span>
            </>
          }
          intro="Journeys that give each destination the time it deserves — not just time to see it, but time to experience it."
        />
        <JourneyGrid journeys={journeys} />
        <div>
          <SecondaryCta href="/journeys">Explore all journeys</SecondaryCta>
        </div>
      </Container>
    </Section>
  );
}

/** 4 · The NoRush Way */
export function HomeNoRushWay() {
  return <NoRushWaySection />;
}

/** 5 · Destinations */
export function HomeDestinations({ destinations }: { destinations: DestinationCardData[] }) {
  if (destinations.length === 0) return null;
  return (
    <Section>
      <Container className="flex flex-col gap-12">
        <SectionHeading
          eyebrow="Destinations"
          title="Places worth staying longer"
          action={
            <Link href="/destinations" className={textLinkClasses()}>
              All destinations
            </Link>
          }
        />
        <DestinationGrid destinations={destinations} />
      </Container>
    </Section>
  );
}

/** 6 · Ways to Travel */
export function HomeWaysToTravel({ waysToTravel }: { waysToTravel: WayToTravel[] }) {
  return (
    <Section tone="white">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          eyebrow="Ways to Travel"
          title="Journeys shaped around who you travel with"
        />
        <ul className="grid gap-7 md:grid-cols-2">
          {waysToTravel.map((w) => (
            <li
              key={w.slug}
              className="group relative flex flex-col overflow-hidden rounded-card border border-cloud bg-mist sm:flex-row"
            >
              <div className="relative aspect-[4/3] bg-cloud sm:aspect-auto sm:w-2/5">
                <Image
                  src={w.image.src}
                  alt={w.image.alt}
                  fill
                  sizes="(min-width: 768px) 20vw, 100vw"
                  unoptimized={w.image.src.endsWith(".svg")}
                  className="card-photo object-cover"
                />
                <CardPhotoShade edge={false} />
              </div>
              <div className="flex flex-1 flex-col gap-3 p-6 md:p-8">
                <Heading size="h3" as="h3">
                  <Link
                    href={`/ways-to-travel/${w.slug}`}
                    className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-card focus-visible:after:outline-2 focus-visible:after:outline-offset-[-2px] focus-visible:after:outline-terracotta-deep"
                  >
                    {w.title}
                  </Link>
                </Heading>
                <Text muted>{w.summary}</Text>
                <span
                  aria-hidden="true"
                  className={textLinkClasses("mt-auto self-start pt-2 group-hover:border-ink")}
                >
                  Explore
                </span>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

/** 7 · Editorial “another night” statement */
export function HomeEditorialStatement() {
  return (
    <Section tone="ink">
      <Container className="flex flex-col items-center gap-6 text-center">
        <span aria-hidden="true" className="text-h1 leading-none text-terracotta">
          “
        </span>
        <blockquote className="max-w-4xl">
          <p className="text-h1 font-light">
            Sometimes, the best thing we can add to your itinerary is another night.
          </p>
        </blockquote>
      </Container>
    </Section>
  );
}

/** 8 · About teaser */
export function HomeAboutTeaser() {
  return (
    <Section>
      <Container className="grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div className="flex flex-col gap-4">
          <Eyebrow>About NoRush</Eyebrow>
          <Heading size="h2">
            A good holiday shouldn’t feel like a race from one place to the next.
          </Heading>
        </div>
        <div className="flex flex-col items-start gap-6">
          <Text size="body-lg" muted>
            Too often, itineraries are built around how much can be covered — another city, another
            hotel, another transfer, another box ticked. But some of the best parts of travel happen
            when there is enough time to stay a little longer, go beyond the obvious, try something
            properly, or simply enjoy where you are.
          </Text>
          <Link href="/about" className={textLinkClasses()}>
            About NoRush
          </Link>
        </div>
      </Container>
    </Section>
  );
}

/** 9 · Final CTA */
export function HomeFinalCta() {
  return (
    <ClosingCta
      title="Take your time."
      text="Start with our recommended journey, then shape it around how you like to travel."
      action={<PrimaryCta />}
    />
  );
}
