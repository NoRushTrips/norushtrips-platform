// Homepage sections (design-skill run, 25 November 2026; decision log). On large screens the
// sections from journeys to Ways to Travel each fill a screen of their own.
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Container, Heading, SectionHeading, Text, cn, textLinkClasses } from "@norush/ui";
import { DestinationGrid } from "../destination/DestinationGrid";
import type { DestinationCardData } from "../destination/types";
import { JourneyGrid } from "../journey/JourneyGrid";
import type { HeroVideo, JourneyCardData, JourneyImage } from "../journey/types";
import { CardPhotoShade } from "../site/CardPhotoShade";
import { ClosingCta } from "../site/ClosingCta";
import { HeroTextCta, PrimaryCta } from "../site/Cta";
import { PageHero } from "../site/PageHero";
import type { WayToTravel } from "../ways-to-travel/types";
import { hero, statementImage } from "./home-content";

/** A homepage section: one screen tall on large screens, its heading at the top. */
function Screen({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={cn("bg-mist py-16 text-ink lg:min-h-svh lg:pt-30 lg:pb-16", className)}>
      <Container className="flex flex-col gap-10">{children}</Container>
    </section>
  );
}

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

/** 2 · Featured Journeys — reuses the canonical JourneyCard. */
export function HomeFeaturedJourneys({ journeys }: { journeys: JourneyCardData[] }) {
  if (journeys.length === 0) return null;
  return (
    <Screen>
      <SectionHeading
        className="md:items-baseline!"
        title="Recommended journeys"
        intro={
          <span className="text-ink">
            The nights are already where we think they belong. From there, we shape the route around
            you.
          </span>
        }
      />
      <JourneyGrid journeys={journeys} wideImages />
    </Screen>
  );
}

/** 3 · Destinations */
export function HomeDestinations({ destinations }: { destinations: DestinationCardData[] }) {
  if (destinations.length === 0) return null;
  return (
    <Screen>
      <SectionHeading
        className="md:items-baseline!"
        title="Places worth staying longer"
        action={
          <Link href="/destinations" className={textLinkClasses("tap-target font-medium")}>
            All destinations
          </Link>
        }
      />
      <DestinationGrid destinations={destinations} twoOnPhones />
    </Screen>
  );
}

/** 4 · Ways to Travel */
export function HomeWaysToTravel({ waysToTravel }: { waysToTravel: WayToTravel[] }) {
  return (
    <Screen>
      <SectionHeading title="Journeys for families and couples" />
      <ul className="grid gap-7 md:grid-cols-2">
        {waysToTravel.map((w) => (
          <li
            key={w.slug}
            className="group relative flex flex-col overflow-hidden rounded-card border border-cloud bg-white transition-[translate,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-dusk motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            <div className="relative aspect-[3/2] overflow-hidden bg-cloud">
              <Image
                src={w.image.src}
                alt={w.image.alt}
                fill
                sizes="(min-width: 1312px) 36rem, (min-width: 768px) 50vw, 100vw"
                unoptimized={w.image.src.endsWith(".svg")}
                className="card-photo object-cover object-[50%_20%] transition-transform duration-700 ease-out group-focus-within:scale-[1.03] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-focus-within:scale-100 motion-reduce:group-hover:scale-100"
              />
              <CardPhotoShade edge={false} />
            </div>
            <div className="flex flex-1 flex-col gap-2.5 p-6 md:p-7">
              <Heading size="h3" as="h3">
                <Link
                  href={`/ways-to-travel/${w.slug}`}
                  className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-card focus-visible:after:outline-2 focus-visible:after:outline-offset-[-2px] focus-visible:after:outline-terracotta-deep"
                >
                  {w.title}
                </Link>
              </Heading>
              <Text>{w.summary}</Text>
            </div>
          </li>
        ))}
      </ul>
    </Screen>
  );
}

/** 5 · Editorial “another night” statement, set on a full-width photograph. */
export function HomeEditorialStatement() {
  return (
    <section className="relative isolate flex min-h-[32rem] items-end overflow-hidden bg-ink text-white lg:min-h-[44rem]">
      <Image
        src={statementImage.src}
        alt={statementImage.alt}
        fill
        // The photo fills the height on small screens, so it is drawn wider than the screen.
        sizes="(min-width: 910px) 100vw, 910px"
        className="-z-10 object-cover"
      />
      {/* Ink shade rising from the bottom keeps the words readable (WCAG 1.4.3); the trees stay clear. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(29_36_48/0.74)_0%,rgb(29_36_48/0.56)_38%,rgb(29_36_48/0.12)_70%,transparent_100%)]"
      />
      <Container className="pt-40 pb-16 lg:pb-24">
        <blockquote className="max-w-4xl">
          <p className="text-h1 font-light">
            Sometimes, the best thing we can add to your itinerary is another night.
          </p>
        </blockquote>
      </Container>
    </section>
  );
}

/** 6 · Final CTA */
export function HomeFinalCta() {
  return (
    <ClosingCta
      title="Take your time."
      text="Start with our recommended journey, then shape it around how you like to travel."
      action={<PrimaryCta />}
    />
  );
}
