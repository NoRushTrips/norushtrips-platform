import { JourneyCard } from "./JourneyCard";
import type { JourneyCardData } from "./types";

/** Responsive grid of canonical Journey Cards: 1 / 2 / 3 columns, numbered 01, 02… in order. */
export function JourneyGrid({
  journeys,
  headingAs,
  columns = 3,
  wideImages,
}: {
  journeys: JourneyCardData[];
  headingAs?: "h2" | "h3";
  /** At most 2 inside a page's content column, beside a sidebar. */
  columns?: 2 | 3;
  /** Flatter photographs, so the row fits one screen (homepage). */
  wideImages?: boolean;
}) {
  return (
    <ul className={`grid gap-7 sm:grid-cols-2 ${columns === 3 ? "lg:grid-cols-3" : ""}`}>
      {journeys.map((journey, i) => (
        <li key={journey.slug} className="flex">
          <JourneyCard
            journey={journey}
            headingAs={headingAs}
            position={i + 1}
            wideImage={wideImages}
            className="w-full"
          />
        </li>
      ))}
    </ul>
  );
}
