// Display formatting for the admin.
import { decimalToMoney, minorDigits } from "@norush/database";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** "2027-08-21" → "21 Aug 2027". */
export const formatDay = (isoDate: string) => dateFormat.format(new Date(`${isoDate}T00:00:00Z`));

/**
 * Formats an exact decimal string as money for display. The amount is converted to integer minor
 * units first (ADR-010); currencies the money helpers do not know are shown as typed.
 */
export function formatAmount(amount: string, currency: string): string {
  try {
    const { amountMinor } = decimalToMoney(amount, currency);
    const digits = minorDigits(currency);
    return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-GB", {
      style: "currency",
      currency,
      // Whole amounts without decimals; otherwise all of them (₹2,99,000.50).
      minimumFractionDigits: amountMinor % 10 ** digits === 0 ? 0 : digits,
      maximumFractionDigits: digits,
    }).format(amountMinor / 10 ** digits);
  } catch {
    return `${amount} ${currency}`;
  }
}

/** Today's date as "YYYY-MM-DD" (UTC). */
export const today = () => new Date().toISOString().slice(0, 10);
