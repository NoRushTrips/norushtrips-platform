import Link from "next/link";
import type { AdminDeparture } from "@norush/database";
import { neededToRun, placesLeft } from "@norush/domain";
import { cn } from "@norush/ui";
import { formatAmount, formatDay } from "@/lib/format";

const STATUS_STYLES = {
  scheduled: "bg-ink text-white",
  closed: "border border-cloud bg-white text-dusk",
  cancelled: "bg-cloud text-dusk line-through",
};

/** Departures as a table; `showTour` adds the tour column (hidden on a tour's own page). */
export function DepartureTable({
  departures,
  showTour = true,
}: {
  departures: AdminDeparture[];
  showTour?: boolean;
}) {
  return (
    <div className="overflow-x-auto rounded-card border border-cloud bg-white">
      <table className="w-full min-w-[640px] text-left text-body">
        <thead className="border-b border-cloud text-small text-dusk">
          <tr>
            <th scope="col" className="px-5 py-3 font-medium">
              Dates
            </th>
            {showTour && (
              <th scope="col" className="px-5 py-3 font-medium">
                Tour
              </th>
            )}
            <th scope="col" className="px-5 py-3 font-medium">
              Status
            </th>
            <th scope="col" className="px-5 py-3 font-medium">
              Booked
            </th>
            <th scope="col" className="px-5 py-3 font-medium">
              Price
            </th>
          </tr>
        </thead>
        <tbody>
          {departures.map((d) => (
            <tr key={d.id} className="border-b border-mist last:border-b-0 hover:bg-mist">
              <td className="px-5 py-3">
                <Link
                  href={`/departures/${d.id}`}
                  className="font-medium underline-offset-4 hover:underline"
                >
                  {formatDay(d.startDate)} – {formatDay(d.endDate)}
                </Link>
              </td>
              {showTour && <td className="px-5 py-3 text-dusk">{d.tour.title}</td>}
              <td className="px-5 py-3">
                <span
                  className={cn(
                    "inline-flex rounded-full px-3 py-1 text-small font-medium capitalize",
                    STATUS_STYLES[d.status],
                  )}
                >
                  {d.status}
                </span>
              </td>
              <td className="px-5 py-3">
                <Bookings departure={d} />
              </td>
              <td className="px-5 py-3 text-dusk">
                {d.priceAmount && d.priceCurrency
                  ? formatAmount(d.priceAmount, d.priceCurrency)
                  : "Tour price"}
              </td>
            </tr>
          ))}
          {departures.length === 0 && (
            <tr>
              <td colSpan={showTour ? 5 : 4} className="px-5 py-8 text-center text-dusk">
                No departures.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

/**
 * "6 / 10" with places left ("Full" at the maximum), and how many more it needs to reach the
 * minimum group size, or that it has.
 */
function Bookings({ departure: d }: { departure: AdminDeparture }) {
  const left = placesLeft(d);
  const needed = neededToRun(d);
  return (
    <div className="flex flex-col">
      <span className="font-medium tabular-nums">
        {d.capacity === null ? d.bookedCount : `${d.bookedCount} / ${d.capacity}`}
        {left !== null && (
          <span
            className={cn("ml-2 text-small", left === 0 ? "text-terracotta-deep" : "text-dusk")}
          >
            {left === 0 ? "Full" : `${left} left`}
          </span>
        )}
      </span>
      {d.minGroupSize !== null && (
        <span className="text-small text-dusk">
          {needed > 0 ? `Needs ${needed} more to run (min ${d.minGroupSize})` : "Minimum reached"}
        </span>
      )}
    </div>
  );
}
