import type { Money } from "@/components/journey/types";

// Minor units per major unit, by currency. Extend when a new currency is used.
const minorUnits: Record<string, number> = { INR: 100, USD: 100, EUR: 100, GBP: 100 };

/** Formats integer minor units for display, without decimals. */
export function formatMoney({ amountMinor, currency }: Money): string {
  const major = Math.round(amountMinor / (minorUnits[currency] ?? 100));
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-GB", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(major);
}

export function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`;
}
