import { JourneyCard } from "./JourneyCard";
import type { JourneyCardData } from "./types";

/** Responsive grid of canonical Journey Cards: 1 / 2 / 3 columns. */
export function JourneyGrid({ journeys }: { journeys: JourneyCardData[] }) {
  return (
    <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
      {journeys.map((journey) => (
        <li key={journey.slug} className="flex">
          <JourneyCard journey={journey} className="w-full" />
        </li>
      ))}
    </ul>
  );
}
