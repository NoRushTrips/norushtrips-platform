import Image from "next/image";
import Link from "next/link";
import { cn } from "@norush/ui";
import { PLAN_YOUR_TRIP_HREF, customiseHref } from "../site/navigation";
import type { JourneyCardData } from "./types";

type Stop = { place: string; nights?: number };

/** At most this many stops are listed; a longer route lists one fewer and adds "+ N more stops". */
const MAX_STOPS = 4;
/** Night dots stop at a week, so one long stay cannot push the row wider. */
const MAX_DOTS = 7;

/**
 * The route from the journey's pacing summary (admin), e.g. "Tokyo 4N • Hakone 2N • Kyoto 3N":
 * each place with its nights. A part without nights keeps just the place.
 */
export function routeStops(pacingSummary: string): Stop[] {
  return pacingSummary
    .split(/[•·|,]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const m = s.match(/^(.+?)\s+(\d+)\s*N(?:ights?)?$/i);
      return m ? { place: m[1]!, nights: Number(m[2]) } : { place: s };
    });
}

const nightsLabel = (n: number) => `${n} ${n === 1 ? "night" : "nights"}`;

/** Where you stay, one yellow dot per night beside each place. Nothing for a route of one stop. */
export function StayList({ pacingSummary }: { pacingSummary: string }) {
  const all = routeStops(pacingSummary);
  const stops = all.length > MAX_STOPS ? all.slice(0, MAX_STOPS - 1) : all;
  const more = all.length - stops.length;
  if (all.length < 2) return null;

  return (
    <div className="mt-3 border-t border-cloud pt-2.5">
      <ol aria-label="Where you stay" className="flex flex-col gap-1.5">
        {stops.map((s, i) => (
          <li
            key={`${s.place}-${i}`}
            className="flex items-center justify-between gap-3 text-[0.875rem]"
          >
            <span className="min-w-0 font-semibold text-ink">{s.place}</span>
            {s.nights !== undefined && (
              <span className="flex shrink-0 items-center gap-2">
                <span aria-hidden="true" className="flex gap-1">
                  {Array.from({ length: Math.min(s.nights, MAX_DOTS) }, (_, k) => (
                    <span key={k} className="size-2 rounded-full bg-yellow" />
                  ))}
                </span>
                <span className="min-w-14 text-right text-dusk">{nightsLabel(s.nights)}</span>
              </span>
            )}
          </li>
        ))}
      </ol>
      {more > 0 && (
        <p className="mt-1 text-[0.8125rem] text-dusk">
          + {more} more {more === 1 ? "stop" : "stops"}
        </p>
      )}
    </div>
  );
}

/** Small cards: the whole route on one short line, e.g. "Tokyo 4N · Hakone 2N · Kyoto 3N". */
function RouteLine({ pacingSummary }: { pacingSummary: string }) {
  const stops = routeStops(pacingSummary);
  if (stops.length < 2) return null;
  return (
    <p className="mt-2.5 border-t border-cloud pt-2 text-[0.8125rem] leading-snug text-ink">
      <span className="sr-only">Where you stay: </span>
      {stops.map((s, i) => (
        <span key={`${s.place}-${i}`}>
          {i > 0 && (
            <span aria-hidden="true" className="font-bold text-yellow">
              {" "}
              ·{" "}
            </span>
          )}
          {/* A place and its nights stay together on one line. */}
          <span className="whitespace-nowrap">
            <span className="font-semibold">{s.place}</span>
            {s.nights !== undefined && (
              <span className="text-dusk">
                {" "}
                <span aria-hidden="true">{s.nights}N</span>
                <span className="sr-only">{nightsLabel(s.nights)}</span>
              </span>
            )}
          </span>
        </span>
      ))}
    </p>
  );
}

/**
 * The journey card (owner decisions, 30 November 2026: card S2 with button B4). A white postcard
 * frame: the photo with the length on it; the journey's name in handwriting; the country and best
 * time; then where you stay, one yellow dot per night beside each place, so the long stays show at
 * a glance; and "Explore this trip" underlined in yellow.
 *
 * The whole card is one link (the heading's link stretches over it); the button is drawn, not a
 * second control. On hover the card lifts, the photo eases in, the underline turns green and the
 * arrow steps forward. A journey without its own page leads to Plan your trip with the journey
 * preselected. Without a route in the admin, the card simply has no list.
 */
/** How the journey can be taken, for the label on its photo. */
export function travelModeLabel(j: Pick<JourneyCardData, "isGroup" | "isPrivate">) {
  if (j.isGroup && j.isPrivate) return "Group or private";
  return j.isGroup ? "Group departures" : "Private journey";
}

export function JourneyPostcard({
  journey: j,
  headingAs: Heading = "h3",
  sizes = "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 90vw",
  className,
  showTravelMode = false,
  showCustomise = false,
  compact = false,
}: {
  journey: JourneyCardData;
  headingAs?: "h2" | "h3";
  sizes?: string;
  className?: string;
  /** A label on the photo: "Group departures", "Private journey" or both (Journeys page). */
  showTravelMode?: boolean;
  /** A "Customise" link beside "Explore this trip" (Journeys page). */
  showCustomise?: boolean;
  /** A smaller card, four to a row beside the Journeys page filters. */
  compact?: boolean;
}) {
  const href = j.hasPage
    ? `/journeys/${j.slug}`
    : { pathname: PLAN_YOUR_TRIP_HREF, query: { journey: j.slug } };

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col rounded-[3px] bg-white text-ink shadow-[0_10px_28px_rgb(14_30_30/0.12)] transition-[translate,box-shadow] duration-300 focus-within:-translate-y-1 hover:-translate-y-1 hover:shadow-[0_18px_36px_-14px_rgb(255_197_51/0.45)] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        compact ? "p-2.5" : "p-3",
        className,
      )}
    >
      <div className="relative aspect-[4/3.2] overflow-hidden bg-mist">
        <Image
          src={j.heroImage.src}
          alt={j.heroImage.alt}
          fill
          sizes={sizes}
          unoptimized={j.heroImage.src.endsWith(".svg")}
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <span
          className={cn(
            "absolute rounded-full bg-white/92 font-semibold text-pine backdrop-blur-sm",
            compact
              ? "top-2 left-2 px-2 py-0.5 text-[0.75rem]"
              : "top-3 left-3 px-3 py-1 text-[0.8125rem]",
          )}
        >
          {j.duration} days
        </span>
        {showTravelMode && (j.isGroup || j.isPrivate) && (
          <span
            className={cn(
              "absolute rounded-full bg-pine/88 font-semibold text-white backdrop-blur-sm",
              compact
                ? "top-2 right-2 px-2 py-0.5 text-[0.75rem]"
                : "top-3 right-3 px-3 py-1 text-[0.8125rem]",
            )}
          >
            {travelModeLabel(j)}
          </span>
        )}
      </div>

      <div className={cn("flex flex-1 flex-col pt-3", compact ? "px-1" : "px-1.5")}>
        <Heading
          className={cn(
            "font-hand leading-[1.02] font-normal text-balance",
            compact ? "text-[1.5rem]" : "text-[2rem]",
          )}
        >
          <Link
            href={href}
            className="after:absolute after:inset-0 after:z-10 after:rounded-[3px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-pine"
          >
            {j.title}
          </Link>
        </Heading>
        <p className="mt-1 text-[0.8125rem] text-dusk">
          {[j.geography.destination, j.bestSeason && `Best in ${j.bestSeason}`]
            .filter(Boolean)
            .join(" · ")}
        </p>

        {compact ? (
          <RouteLine pacingSummary={j.pacingSummary} />
        ) : (
          <StayList pacingSummary={j.pacingSummary} />
        )}

        {/* Part of the card's link (above), so not a second control. */}
        <div
          className={cn(
            "mt-auto flex min-h-11 pt-3",
            compact ? "flex-col items-start gap-3" : "items-end justify-between gap-3",
          )}
        >
          <span
            aria-hidden="true"
            className="relative inline-flex items-center gap-2 pb-1 text-[0.9375rem] font-semibold text-pine"
          >
            {j.hasPage ? "Explore this trip" : "Plan this trip"}
            <svg
              viewBox="0 0 8 13"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-2.5 w-1.5 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
            >
              <path d="M1.5 1.5l5 5-5 5" />
            </svg>
            <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-yellow transition-colors duration-300 group-hover:bg-pine motion-reduce:transition-none" />
          </span>
          {showCustomise && (
            // Its own link, above the card's (z-20 over the card link's z-10 cover).
            <Link
              href={customiseHref(j.slug)}
              className={cn(
                "relative z-20",
                compact
                  ? "tap-target inline-flex min-h-8 items-center gap-1.5 rounded-full bg-yellow px-3.5 text-[0.8125rem] font-semibold text-pine transition-colors hover:bg-pine hover:text-white"
                  : "-mb-1 inline-flex min-h-11 items-end pb-1 text-[0.8125rem] font-medium text-dusk underline decoration-cloud underline-offset-4 hover:text-ink hover:decoration-pine",
              )}
            >
              {compact && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  className="size-3.5 shrink-0"
                >
                  <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
                  <circle cx="15" cy="7" r="2" />
                  <circle cx="9" cy="17" r="2" />
                </svg>
              )}
              Customise for your group
              <span className="sr-only">: {j.title}</span>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
