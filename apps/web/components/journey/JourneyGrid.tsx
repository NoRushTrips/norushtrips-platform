import { JourneyCard } from "./JourneyCard";
import type { JourneyCardData } from "./types";

/** Responsive grid of canonical Journey Cards: 1 / 2 / 3 columns. */
export function JourneyGrid({
  journeys,
  headingAs,
}: {
  journeys: JourneyCardData[];
  headingAs?: "h2" | "h3";
}) {
  return (
    <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
      {journeys.map((journey) => (
        <li key={journey.slug} className="flex">
          <JourneyCard journey={journey} headingAs={headingAs} className="w-full" />
        </li>
      ))}
    </ul>
  );
}
