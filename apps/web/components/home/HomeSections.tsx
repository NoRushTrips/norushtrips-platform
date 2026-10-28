// Homepage V1 sections, in the approved order (playbook Phase 5). Layout follows direction C4.
import Image from "next/image";
import Link from "next/link";
import type { HomeIdeaRecord } from "@norush/database";
import { HOME_IDEA_COPY } from "@norush/domain";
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
import { hero, homeIdeaImages } from "./home-content";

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

/**
 * 2 · Brand idea, told in photographs (owner choice, 28 October 2026): one wide photo with the
 * heading and text on it, then three moments. Photos and words come from the admin; anything
 * left empty falls back to the approved copy and the bundled placeholders.
 */
export function HomeBrandIdea({ idea }: { idea: HomeIdeaRecord }) {
  const image = idea.image ?? homeIdeaImages.main;
  return (
    <Section tone="white">
      <Container className="flex flex-col gap-6 md:gap-8">
        <div className="relative isolate overflow-hidden rounded-card bg-cloud">
          <div className="absolute inset-0 -z-10">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(min-width: 82rem) 82rem, 100vw"
              unoptimized={image.src.endsWith(".svg")}
              className="card-photo slow-zoom object-cover"
            />
            {/* Ink shade behind the words (WCAG 1.4.3), strongest at the bottom-left. */}
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-[linear-gradient(to_top,rgb(29_36_48/0.82)_0%,rgb(29_36_48/0.55)_40%,transparent_75%)] lg:bg-[linear-gradient(to_right,rgb(29_36_48/0.62)_0%,rgb(29_36_48/0.35)_40%,transparent_65%),linear-gradient(to_top,rgb(29_36_48/0.4)_0%,transparent_60%)]"
            />
          </div>
          <div
            data-tone="dark"
            className="flex min-h-[32rem] max-w-2xl flex-col justify-end gap-4 p-6 text-white sm:p-10 lg:min-h-[36rem] lg:p-14"
          >
            <Eyebrow tone="on-image">The NoRush Idea</Eyebrow>
            <Heading size="h1" as="h2">
              {idea.heading ?? HOME_IDEA_COPY.heading}
            </Heading>
            <Text size="body-lg" className="max-w-lg">
              {idea.text ?? HOME_IDEA_COPY.text}
            </Text>
          </div>
        </div>
        <ul className="grid gap-6 sm:grid-cols-3">
          {idea.moments.map((moment, i) => {
            const photo = moment.image ?? homeIdeaImages.moments[i];
            if (!photo) return null;
            return (
              <li key={i} className="flex flex-col gap-3">
                <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-cloud">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 82rem) 26rem, (min-width: 640px) 33vw, 100vw"
                    unoptimized={photo.src.endsWith(".svg")}
                    className="card-photo slow-zoom object-cover"
                  />
                  <CardPhotoShade edge={false} />
                </div>
                <Text size="body-lg">{moment.caption ?? HOME_IDEA_COPY.captions[i]}</Text>
              </li>
            );
          })}
        </ul>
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
