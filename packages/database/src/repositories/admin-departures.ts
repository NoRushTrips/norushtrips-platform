// Departures for the admin (staff sessions; RLS lets content editors and OPERATIONS manage them).
// Departures are not public yet (open decision).
import type { DepartureStatus, DepartureTour, SellingMode, ValidDeparture } from "@norush/domain";
import type { NoRushClient } from "../client";
import { RepositoryError, toRepositoryError } from "./errors";

const fail = (action: string, error: Parameters<typeof toRepositoryError>[1]) =>
  toRepositoryError(action, error, "departure");

export type AdminDeparture = {
  id: string;
  tour: { id: string; title: string; journeyNumber: number };
  startDate: string;
  endDate: string;
  status: DepartureStatus;
  /** Maximum group size. */
  capacity: number | null;
  minGroupSize: number | null;
  /** Places booked, counted by hand until bookings exist. */
  bookedCount: number;
  /** The tour's length, from which an empty end date is worked out. */
  durationDays: number;
  /** Exact decimal text, e.g. "285000.00"; null uses the tour's indicative price. */
  priceAmount: string | null;
  priceCurrency: string | null;
  notes: string | null;
};

// Price read as text: never through floating point (ADR-010).
const SELECT = `id, start_date, end_date, status, capacity, min_group_size, booked_count,
  price_amount::text, price_currency, notes, tour:tours(id, title, journey_number, duration_days)`;

type Row = {
  id: string;
  start_date: string;
  end_date: string;
  status: DepartureStatus;
  capacity: number | null;
  min_group_size: number | null;
  booked_count: number;
  price_amount: string | null;
  price_currency: string | null;
  notes: string | null;
  tour: { id: string; title: string; journey_number: number; duration_days: number };
};

const toDeparture = (r: Row): AdminDeparture => ({
  id: r.id,
  tour: { id: r.tour.id, title: r.tour.title, journeyNumber: r.tour.journey_number },
  startDate: r.start_date,
  endDate: r.end_date,
  status: r.status,
  capacity: r.capacity,
  minGroupSize: r.min_group_size,
  bookedCount: r.booked_count,
  durationDays: r.tour.duration_days,
  priceAmount: r.price_amount,
  priceCurrency: r.price_currency,
  notes: r.notes,
});

/** Departures in date order; from `fromDate` onwards when given (e.g. today, to hide past ones). */
export async function listDepartures(
  client: NoRushClient,
  filter: { fromDate?: string; tourId?: string } = {},
): Promise<AdminDeparture[]> {
  let query = client.from("departures").select(SELECT).order("start_date");
  if (filter.fromDate) query = query.gte("end_date", filter.fromDate);
  if (filter.tourId) query = query.eq("tour_id", filter.tourId);
  const { data, error } = await query;
  if (error) throw fail("load departures", error);
  return (data as unknown as Row[]).map(toDeparture);
}

export async function getDepartureForEdit(
  client: NoRushClient,
  id: string,
): Promise<AdminDeparture | undefined> {
  const { data, error } = await client.from("departures").select(SELECT).eq("id", id).maybeSingle();
  if (error) throw fail("load the departure", error);
  return data ? toDeparture(data as unknown as Row) : undefined;
}

export type DepartureTourOption = DepartureTour & { id: string; label: string };

/** Tours sold as fixed departures, for choosing a departure's tour. */
export async function listFixedDepartureTours(
  client: NoRushClient,
): Promise<DepartureTourOption[]> {
  const { data, error } = await client
    .from("tours")
    .select("id, title, journey_number, duration_days, selling_modes")
    .contains("selling_modes", ["FIXED_DEPARTURE"])
    .order("journey_number");
  if (error) throw fail("load tours", error);
  return data.map((t) => ({
    id: t.id,
    label: `${String(t.journey_number).padStart(2, "0")} · ${t.title}`,
    durationDays: t.duration_days,
    sellingModes: t.selling_modes as SellingMode[],
  }));
}

/** The facts the departure rules need about a tour. */
export async function getDepartureTour(
  client: NoRushClient,
  tourId: string,
): Promise<DepartureTour | undefined> {
  if (!tourId) return undefined;
  const { data, error } = await client
    .from("tours")
    .select("duration_days, selling_modes")
    .eq("id", tourId)
    .maybeSingle();
  if (error) throw fail("load the tour", error);
  return data
    ? { durationDays: data.duration_days, sellingModes: data.selling_modes as SellingMode[] }
    : undefined;
}

function toRow(d: ValidDeparture) {
  return {
    tour_id: d.tourId,
    start_date: d.startDate,
    end_date: d.endDate,
    status: d.status,
    capacity: d.capacity,
    min_group_size: d.minGroupSize,
    booked_count: d.bookedCount,
    // Sent as an exact decimal string; PostgREST casts it to numeric (ADR-010). The generated
    // types describe numeric columns as number.
    price_amount: (d.price?.amount ?? null) as unknown as number | null,
    price_currency: d.price?.currency ?? null,
    notes: d.notes,
  };
}

const duplicateDate = (error: { code?: string; message: string }) =>
  error.code === "23505" && error.message.includes("departures_one_per_day");

/** The database's own group-size checks, as field errors (the domain checks first). */
function groupSizeError(error: { code?: string; message: string }) {
  if (error.code !== "23514") return undefined;
  if (error.message.includes("departures_booked_within_max")) {
    return new RepositoryError("More places booked than the maximum group size.", "bookedCount");
  }
  if (error.message.includes("departures_min_within_max")) {
    return new RepositoryError(
      "The minimum is larger than the maximum group size.",
      "minGroupSize",
    );
  }
  return undefined;
}

export async function createDeparture(
  client: NoRushClient,
  departure: ValidDeparture,
): Promise<string> {
  const { data, error } = await client
    .from("departures")
    .insert(toRow(departure))
    .select("id")
    .single();
  if (error && duplicateDate(error)) throw dateTaken();
  if (error) throw groupSizeError(error) ?? fail("create the departure", error);
  return data.id;
}

export async function updateDeparture(
  client: NoRushClient,
  id: string,
  departure: ValidDeparture,
): Promise<void> {
  const { error } = await client.from("departures").update(toRow(departure)).eq("id", id);
  if (error && duplicateDate(error)) throw dateTaken();
  if (error) throw groupSizeError(error) ?? fail("save the departure", error);
}

export async function deleteDeparture(client: NoRushClient, id: string): Promise<void> {
  const { error } = await client.from("departures").delete().eq("id", id);
  if (error) throw fail("delete the departure", error);
}

function dateTaken() {
  return new RepositoryError("This tour already has a departure on that date.", "startDate");
}
