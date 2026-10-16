// Fixed departures (blueprint §04): dated, capacity-limited runs of a Tour sold as
// FIXED_DEPARTURE. FIT trips need no departure.
import type { SellingMode } from "./tour";
import {
  optional,
  parseDecimalAmount,
  parseWholeNumber,
  type FieldErrors,
  type Result,
} from "./validation";

export const DEPARTURE_STATUSES = ["scheduled", "closed", "cancelled"] as const;
export type DepartureStatus = (typeof DEPARTURE_STATUSES)[number];

export const MAX_DEPARTURE_CAPACITY = 99;

/** Raw editor input: every value as typed. */
export type DepartureInput = {
  tourId: string;
  startDate: string;
  /** Empty means "start date + tour duration − 1". */
  endDate: string;
  status: string;
  capacity: string;
  priceAmount: string;
  priceCurrency: string;
  notes: string;
};

/** The tour a departure belongs to, as far as the rules need it. */
export type DepartureTour = { durationDays: number; sellingModes: readonly SellingMode[] };

export type ValidDeparture = {
  tourId: string;
  startDate: string;
  endDate: string;
  status: DepartureStatus;
  capacity: number | null;
  /** Exact decimal string, never a float (ADR-010); null uses the tour's indicative price. */
  price: { amount: string; currency: string } | null;
  notes: string | null;
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function parseDate(text: string): Date | undefined {
  if (!ISO_DATE.test(text)) return undefined;
  const date = new Date(`${text}T00:00:00Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== text
    ? undefined
    : date;
}

const addDays = (date: Date, days: number) =>
  new Date(date.getTime() + days * 86_400_000).toISOString().slice(0, 10);

export function validateDeparture(
  input: DepartureInput,
  tour: DepartureTour | undefined,
): Result<ValidDeparture> {
  const errors: FieldErrors = {};

  if (!tour) errors.tourId = "Choose a tour.";
  else if (!tour.sellingModes.includes("FIXED_DEPARTURE")) {
    errors.tourId =
      "This tour is not sold as fixed departures. Tick “Fixed departure” on the tour first.";
  }

  const start = parseDate(input.startDate.trim());
  if (!start) errors.startDate = "Enter a start date.";

  let endDate = input.endDate.trim();
  if (!endDate && start && tour) endDate = addDays(start, tour.durationDays - 1);
  const end = parseDate(endDate);
  if (input.endDate.trim() && !end) errors.endDate = "Enter a valid end date.";
  else if (start && end && end < start) errors.endDate = "The end date is before the start date.";

  const status = input.status.trim() || "scheduled";
  if (!(DEPARTURE_STATUSES as readonly string[]).includes(status)) {
    errors.status = "Choose a status.";
  }

  let capacity: number | null = null;
  if (input.capacity.trim()) {
    const n = parseWholeNumber(input.capacity);
    if (!n || n < 1 || n > MAX_DEPARTURE_CAPACITY) {
      errors.capacity = `Enter a number of places from 1 to ${MAX_DEPARTURE_CAPACITY}.`;
    } else capacity = n;
  }

  // Price: optional, all-or-nothing, exact decimal.
  let price: ValidDeparture["price"] = null;
  if (input.priceAmount.trim()) {
    const amount = parseDecimalAmount(input.priceAmount);
    const currency = input.priceCurrency.trim().toUpperCase();
    if (!amount || Number(amount) <= 0) {
      errors.priceAmount = "Enter an amount like 285000 or 285000.50.";
    }
    if (!/^[A-Z]{3}$/.test(currency)) errors.priceCurrency = "Use a three-letter code, e.g. INR.";
    if (amount && /^[A-Z]{3}$/.test(currency)) price = { amount, currency };
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      tourId: input.tourId.trim(),
      startDate: input.startDate.trim(),
      endDate,
      status: status as DepartureStatus,
      capacity,
      price,
      notes: optional(input.notes),
    },
  };
}
