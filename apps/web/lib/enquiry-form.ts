import type { MonthOption } from "@/components/enquiry/EnquiryForm";

/** Request-time values for the enquiry form: the render time (spam check) and the selectable months. */
export function enquiryFormContext(now = new Date()): {
  renderedAt: number;
  months: MonthOption[];
} {
  return { renderedAt: now.getTime(), months: travelMonths(now) };
}

/** This month and the next 23, for "When would you like to go?". */
function travelMonths(now: Date): MonthOption[] {
  const label = new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return Array.from({ length: 24 }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + i, 1));
    return { value: d.toISOString().slice(0, 7), label: label.format(d) };
  });
}
