import { JourneyPostcard } from "./JourneyPostcard";
import type { JourneyCardData } from "./types";

/** Responsive grid of journey postcards (docs/05 §6): 1 / 2 / 3 columns. */
export function JourneyGrid({
  journeys,
  headingAs,
  columns = 3,
}: {
  journeys: JourneyCardData[];
  headingAs?: "h2" | "h3";
  /** At most 2 inside a page's content column, beside a sidebar. */
  columns?: 2 | 3;
}) {
  return (
    <ul className={`grid gap-7 sm:grid-cols-2 ${columns === 3 ? "lg:grid-cols-3" : ""}`}>
      {journeys.map((journey) => (
        <li key={journey.slug}>
          <JourneyPostcard
            journey={journey}
            headingAs={headingAs}
            sizes={
              columns === 3
                ? "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 90vw"
                : "(min-width: 640px) 40vw, 90vw"
            }
          />
        </li>
      ))}
    </ul>
  );
}
