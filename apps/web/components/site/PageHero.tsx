import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Container, Eyebrow, Heading, PauseIcon, Section, Text } from "@norush/ui";
import type { HeroVideo as HeroVideoData, JourneyImage } from "../journey/types";
import { HeroVideo } from "./HeroVideo";

export type Crumb = { label: string; href?: string };

export type PageHeroProps = {
  /** Trail ending with the current page (rendered without a link). */
  breadcrumbs?: Crumb[];
  /** Small label above the title; the homepage hero has none. */
  eyebrow?: string;
  title: string;
  intro: string;
  actions: ReactNode;
  image: JourneyImage;
  /** Optional video over the image; the image stays as its poster and fallback. */
  video?: HeroVideoData;
  /** Optional pause badge on the image, e.g. "10 Days · Easygoing". */
  badge?: string;
  /** The homepage's brand line: larger, set on two lines. Page titles use the display size. */
  statement?: boolean;
};

/**
 * How heroes are laid out: "split" puts the text beside the media; "full" lets the image or video
 * fill the whole hero with the text over it. Trial of the full-screen layout (22 October 2026);
 * set back to "split" to compare.
 */
export const HERO_LAYOUT: "split" | "full" = "full";

/** The C4 page opening shared by the homepage, journeys and destinations. */
export function PageHero(props: PageHeroProps) {
  return HERO_LAYOUT === "full" ? <FullHero {...props} /> : <SplitHero {...props} />;
}

function HeroMedia({
  image,
  video,
  sizes,
  controls,
}: {
  image: JourneyImage;
  video?: HeroVideoData;
  sizes: string;
  controls: "page" | "card";
}) {
  return (
    <>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        // The hero image is the page's largest paint: load it first (Next.js 16 replaces
        // the deprecated `priority` with these).
        loading="eager"
        fetchPriority="high"
        sizes={sizes}
        unoptimized={image.src.endsWith(".svg")}
        className="object-cover"
      />
      {video && <HeroVideo video={video} controls={controls} />}
    </>
  );
}

function Badge({ text, className }: { text: string; className: string }) {
  return (
    <span
      className={`absolute flex items-center gap-2 rounded-full bg-ink py-2 pr-3.5 pl-3 text-small font-medium tracking-[0.12em] text-white uppercase ${className}`}
    >
      <PauseIcon className="h-2.5 w-2 text-terracotta" />
      {text}
    </span>
  );
}

function Breadcrumbs({ crumbs, onDark }: { crumbs: Crumb[]; onDark?: boolean }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol
        className={`flex flex-wrap items-center gap-2 text-small ${onDark ? "text-white/80" : "text-dusk"}`}
      >
        {crumbs.map((crumb, i) => (
          <li key={crumb.label} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {crumb.href ? (
              <Link href={crumb.href} className={onDark ? "hover:text-white" : "hover:text-ink"}>
                {crumb.label}
              </Link>
            ) : (
              <span aria-current="page">{crumb.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * The image or video fills the screen edge to edge, running up behind the floating navigation bar
 * (the negative margin equals the header's height). It stops at 90% of the screen height so the
 * next section peeks in. The text sits bottom-left in white, over a soft shade in that corner only,
 * leaving the rest of the footage clear.
 */
function FullHero({
  breadcrumbs,
  eyebrow,
  title,
  intro,
  actions,
  image,
  video,
  badge,
  statement,
}: PageHeroProps) {
  return (
    <section
      data-hero="full"
      className="relative isolate -mt-16 flex min-h-[max(34rem,90svh)] items-end overflow-hidden bg-ink text-white lg:-mt-[4.5rem] lg:min-h-[max(38rem,90svh)]"
    >
      <div className="absolute inset-0 -z-10">
        <HeroMedia image={image} video={video} sizes="100vw" controls="page" />
        {/* A shade at the top keeps the transparent navigation bar readable, even on a pale sky
            (WCAG 1.4.3). */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-48 bg-[linear-gradient(to_bottom,rgb(29_36_48/0.72)_0%,rgb(29_36_48/0.58)_38%,transparent_100%)]"
        />
        {/* Ink shade behind the text so it stays readable on any frame (WCAG 1.4.3): about 70%
            at the bottom-left, fading to clear across the frame. Small screens: from the bottom. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_top,rgb(29_36_48/0.82)_0%,rgb(29_36_48/0.6)_35%,rgb(29_36_48/0.18)_65%,transparent_85%)] lg:bg-[linear-gradient(to_right,rgb(29_36_48/0.6)_0%,rgb(29_36_48/0.45)_30%,rgb(29_36_48/0.12)_50%,transparent_62%),linear-gradient(to_top,rgb(29_36_48/0.35)_0%,transparent_55%)]"
        />
      </div>
      {/* The text keeps to the left 40% on large screens, leaving the right for the subject.
          Clicks pass through the empty part of the container to the video's pause control. */}
      <Container className="pointer-events-none pt-40 pb-12 lg:pt-36 lg:pb-20">
        <div
          data-tone="dark"
          className="pointer-events-auto flex max-w-2xl flex-col gap-6 lg:max-w-[40%]"
        >
          {breadcrumbs && <Breadcrumbs crumbs={breadcrumbs} onDark />}
          {badge && <Badge text={badge} className="static self-start" />}
          {eyebrow && <Eyebrow tone="on-image">{eyebrow}</Eyebrow>}
          {statement ? (
            // The brand line, set on two lines ("Time well / travelled.").
            <h1 className="max-w-[11ch] text-[clamp(3.25rem,1.75rem+5vw,8.5rem)] leading-[1] font-light tracking-[-0.03em]">
              {title}
            </h1>
          ) : (
            <Heading size="display" as="h1">
              {title}
            </Heading>
          )}
          <Text size="body-lg" className="max-w-lg font-normal text-white">
            {intro}
          </Text>
          <div className="mt-2 flex flex-wrap items-center gap-x-8 gap-y-4">{actions}</div>
        </div>
      </Container>
    </section>
  );
}

/** Text beside the media; the media runs from the header to the next section on desktop. */
function SplitHero({
  breadcrumbs,
  eyebrow,
  title,
  intro,
  actions,
  image,
  video,
  badge,
}: PageHeroProps) {
  return (
    <Section className="pt-0 md:pt-0 lg:pb-0">
      <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12 xl:grid-cols-[5fr_7fr]">
        <div className="flex flex-col gap-6">
          {breadcrumbs && <Breadcrumbs crumbs={breadcrumbs} />}
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <Heading size="display" as="h1">
            {title}
          </Heading>
          <Text size="body-lg" muted className="max-w-lg">
            {intro}
          </Text>
          <div className="mt-2 flex flex-wrap items-center gap-4">{actions}</div>
        </div>
        {/* It comes first on small screens; on large screens it takes the larger share. */}
        <div className="relative order-first aspect-[4/3] overflow-hidden rounded-card bg-cloud lg:order-none lg:aspect-auto lg:h-[calc(100svh-4.5rem)] lg:min-h-[32rem]">
          <HeroMedia
            image={image}
            video={video}
            sizes="(min-width: 1280px) 60vw, (min-width: 1024px) 50vw, 100vw"
            controls="card"
          />
          {badge && <Badge text={badge} className="top-4 left-4" />}
        </div>
      </Container>
    </Section>
  );
}
