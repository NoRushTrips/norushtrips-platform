import { JourneyPostcard } from "./JourneyPostcard";
import type { JourneyCardData } from "./types";

/** Responsive grid of journey postcards (docs/05 §6): 1 / 2 / 3 columns. */
export function JourneyGrid({
  journeys,
  headingAs,
  columns = 3,
  showTravelMode,
  showCustomise,
  compact,
}: {
  journeys: JourneyCardData[];
  headingAs?: "h2" | "h3";
  /** At most 2 inside a page's content column, beside a sidebar. */
  columns?: 2 | 3;
  /** Journeys page: the group or private label, and "Customise for your group". */
  showTravelMode?: boolean;
  showCustomise?: boolean;
  /** Smaller cards, three to a row (Journeys page, beside the filters). */
  compact?: boolean;
}) {
  return (
    <ul
      className={
        compact
          ? "grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          : `grid gap-7 sm:grid-cols-2 ${columns === 3 ? "lg:grid-cols-3" : ""}`
      }
    >
      {journeys.map((journey) => (
        <li key={journey.slug}>
          <JourneyPostcard
            journey={journey}
            headingAs={headingAs}
            showTravelMode={showTravelMode}
            showCustomise={showCustomise}
            compact={compact}
            sizes={
              compact
                ? "(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 90vw"
                : columns === 3
                  ? "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 90vw"
                  : "(min-width: 640px) 40vw, 90vw"
            }
          />
        </li>
      ))}
    </ul>
  );
}
