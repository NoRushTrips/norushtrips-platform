import Image from "next/image";
import Link from "next/link";
import { Heading, Text, cn } from "@norush/ui";
import { CardPhotoShade } from "../site/CardPhotoShade";
import type { JourneyCardData } from "./types";

export type JourneyCardProps = {
  journey: JourneyCardData;
  /** Responsive `sizes` hint for the image; match the grid the card sits in. */
  imageSizes?: string;
  /** Heading level for the title: h2 when the cards sit directly under the page's h1. */
  headingAs?: "h2" | "h3";
  /** Position in the list being shown (1, 2, 3…); the card's number. Defaults to the journey number. */
  position?: number;
  /** A flatter photograph, where the card has to fit one screen. */
  wideImage?: boolean;
  className?: string;
};

/**
 * The canonical NoRush Journey Card. Renders only what it is given:
 * no business rules and no destination-specific copy live here.
 */
export function JourneyCard({
  journey,
  imageSizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  headingAs = "h3",
  position,
  wideImage,
  className,
}: JourneyCardProps) {
  const { geography, heroImage } = journey;
  const place = [geography.destination, geography.regions?.join(", ")].filter(Boolean).join(" · ");

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-card border border-cloud bg-white transition-colors hover:border-dusk",
        className,
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-cloud",
          wideImage ? "aspect-[16/10]" : "aspect-[4/3]",
        )}
      >
        <Image
          src={heroImage.src}
          alt={heroImage.alt}
          fill
          sizes={imageSizes}
          unoptimized={heroImage.src.endsWith(".svg")}
          // A slow, slight zoom on hover or keyboard focus; none for reduced motion.
          className="card-photo object-cover transition-transform duration-700 ease-out group-focus-within:scale-[1.04] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-focus-within:scale-100 motion-reduce:group-hover:scale-100"
        />
        <CardPhotoShade edge={false} />
        {/* A light frosted label: regular weight, normal case, no icon, so it sits quietly on the photograph. */}
        <span className="absolute top-4 left-4 rounded-full bg-white/75 px-3.5 py-1.5 text-small text-ink backdrop-blur-md">
          {journey.duration} days · {journey.paceLabel}
        </span>
        <span
          aria-hidden="true"
          className="absolute right-5 bottom-3 text-[2rem] font-light tracking-[-0.02em] text-white"
        >
          {String(position ?? journey.journeyNumber).padStart(2, "0")}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3.5 p-6 md:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <Text size="meta" as="span">
            {place}
          </Text>
          <span className="shrink-0 text-small font-medium tracking-[0.16em] text-terracotta-deep uppercase">
            {journey.bestSeason}
          </span>
        </div>

        <Heading size="h3" as={headingAs} className="font-light">
          {/* The title link stretches over the whole card. */}
          <Link
            href={
              journey.hasPage
                ? `/journeys/${journey.slug}`
                : { pathname: "/plan-your-trip", query: { journey: journey.slug } }
            }
            className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-card focus-visible:after:outline-2 focus-visible:after:outline-offset-[-2px] focus-visible:after:outline-terracotta-deep"
          >
            {journey.title}
            {!journey.hasPage && <span className="sr-only">: plan this journey</span>}
          </Link>
        </Heading>

        <Text muted className="line-clamp-3">
          {journey.shortDescription}
        </Text>

        <div className="mt-auto flex items-center justify-between gap-4 border-t border-cloud pt-5">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="flex items-center gap-2 text-small font-medium tracking-[0.16em] text-dusk uppercase">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-terracotta" />
              Pace
            </span>
            <span className="text-body text-ink">{journey.pacingSummary}</span>
          </div>
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ink text-terracotta transition-transform group-focus-within:translate-x-0.5 group-hover:translate-x-0.5"
          >
            {/* ↗ turns to → on hover or focus (a 45° turn). */}
            <svg
              viewBox="0 0 12 12"
              className="size-3 transition-transform duration-300 ease-out group-focus-within:rotate-45 group-hover:rotate-45 motion-reduce:transition-none"
            >
              <path
                d="M2.5 9.5l7-7M4 2.5h5.5V8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
      </div>
    </article>
  );
}
