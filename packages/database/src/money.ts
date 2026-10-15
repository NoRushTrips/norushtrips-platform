// Money conversion at the repository boundary (ADR-010). Postgres numeric is read as text and
// converted to integer minor units with string arithmetic — never through floating point.

export type Money = {
  /** Integer minor units, e.g. paise or cents. */
  amountMinor: number;
  /** ISO 4217 code, e.g. "INR". */
  currency: string;
};

// Decimal places per currency. Extend when a new currency is used.
const MINOR_DIGITS: Record<string, number> = { INR: 2, USD: 2, EUR: 2, GBP: 2, JPY: 0 };

export function minorDigits(currency: string): number {
  const digits = MINOR_DIGITS[currency];
  if (digits === undefined) throw new Error(`Unsupported currency: ${currency}`);
  return digits;
}

/** Converts a numeric value read as text (e.g. "345000.00") into Money. */
export function decimalToMoney(decimal: string, currency: string): Money {
  const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(decimal.trim());
  if (!match) throw new Error(`Not a decimal amount: "${decimal}"`);
  const [, sign = "", whole = "", fraction = ""] = match;
  const digits = minorDigits(currency);
  if (fraction.replace(/0+$/, "").length > digits) {
    throw new Error(`Amount "${decimal}" has more precision than ${currency} allows`);
  }
  const minor = Number(`${sign}${whole}${fraction.padEnd(digits, "0").slice(0, digits)}`);
  if (!Number.isSafeInteger(minor)) throw new Error(`Amount "${decimal}" is too large`);
  return { amountMinor: minor, currency };
}
