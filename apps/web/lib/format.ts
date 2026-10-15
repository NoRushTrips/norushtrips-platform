import { minorDigits } from "@norush/database";
import type { Money } from "@/components/journey/types";

/** Formats integer minor units for display, without decimals. */
export function formatMoney({ amountMinor, currency }: Money): string {
  const major = Math.round(amountMinor / 10 ** minorDigits(currency));
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-GB", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(major);
}

export function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`;
}
