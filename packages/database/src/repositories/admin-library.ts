// Experiences and accommodations for the admin: reusable content that tours pick from
// (staff sessions; RLS lets content editors see and edit all rows).
import type { ValidAccommodation, ValidExperience } from "@norush/domain";
import type { NoRushClient } from "../client";
import type { Option } from "./admin-tours";
import { toRepositoryError } from "./errors";

type PgError = Parameters<typeof toRepositoryError>[1];
const failExperience = (action: string, error: PgError) =>
  toRepositoryError(action, error, "experience");
const failAccommodation = (action: string, error: PgError) =>
  toRepositoryError(action, error, "place to stay");

/** Tours that use a record, for the editor and to guard deletion. */
export type UsedBy = { id: string; title: string }[];

type TourRef = { tour: { id: string; title: string; journey_number: number } | null };
const usedBy = (rows: TourRef[]): UsedBy =>
  rows
    .flatMap(({ tour }) => (tour ? [tour] : []))
    .sort((a, b) => a.journey_number - b.journey_number)
    .map(({ id, title }) => ({ id, title }));

// ── Experiences ──────────────────────────────────────────────────────────────

export type AdminExperienceListItem = {
  id: string;
  title: string;
  destination: string | null;
  tourCount: number;
  updatedAt: string;
};

export async function listExperiencesForAdmin(
  client: NoRushClient,
): Promise<AdminExperienceListItem[]> {
  const { data, error } = await client
    .from("experiences")
    .select("id, title, updated_at, destinations(name), tour_experiences(tour_id)")
    .order("title");
  if (error) throw failExperience("load experiences", error);
  return data.map((e) => ({
    id: e.id,
    title: e.title,
    destination: e.destinations?.name ?? null,
    tourCount: e.tour_experiences.length,
    updatedAt: e.updated_at,
  }));
}

export type AdminExperienceRecord = {
  id: string;
  title: string;
  description: string;
  destinationId: string | null;
  mediaId: string | null;
  usedBy: UsedBy;
};

export async function getExperienceForEdit(
  client: NoRushClient,
  id: string,
): Promise<AdminExperienceRecord | undefined> {
  const { data, error } = await client
    .from("experiences")
    .select(
      "id, title, description, destination_id, media_id, tour_experiences(tour:tours(id, title, journey_number))",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw failExperience("load the experience", error);
  if (!data) return undefined;
  return {
    id: data.id,
    title: data.title,
    description: data.description,
    destinationId: data.destination_id,
    mediaId: data.media_id,
    usedBy: usedBy(data.tour_experiences as unknown as TourRef[]),
  };
}

const experienceRow = (e: ValidExperience) => ({
  title: e.title,
  description: e.description,
  destination_id: e.destinationId,
  media_id: e.mediaId,
});

export async function createExperience(
  client: NoRushClient,
  experience: ValidExperience,
): Promise<string> {
  const { data, error } = await client
    .from("experiences")
    .insert(experienceRow(experience))
    .select("id")
    .single();
  if (error) throw failExperience("create the experience", error);
  return data.id;
}

export async function updateExperience(
  client: NoRushClient,
  id: string,
  experience: ValidExperience,
): Promise<void> {
  const { error } = await client.from("experiences").update(experienceRow(experience)).eq("id", id);
  if (error) throw failExperience("save the experience", error);
}

/** Deletes an experience. Callers check it is unused first: links to tours would be removed. */
export async function deleteExperience(client: NoRushClient, id: string): Promise<void> {
  const { error } = await client.from("experiences").delete().eq("id", id);
  if (error) throw failExperience("delete the experience", error);
}

export async function listExperienceOptions(client: NoRushClient): Promise<Option[]> {
  const { data, error } = await client
    .from("experiences")
    .select("id, title, destinations(name)")
    .order("title");
  if (error) throw failExperience("load experiences", error);
  return data.map((e) => ({
    id: e.id,
    label: e.destinations ? `${e.title} (${e.destinations.name})` : e.title,
  }));
}

// ── Accommodations ───────────────────────────────────────────────────────────

export type AdminAccommodationListItem = {
  id: string;
  name: string;
  location: string;
  destination: string | null;
  tourCount: number;
  updatedAt: string;
};

export async function listAccommodationsForAdmin(
  client: NoRushClient,
): Promise<AdminAccommodationListItem[]> {
  const { data, error } = await client
    .from("accommodations")
    .select("id, name, location, updated_at, destinations(name), tour_stays(tour_id)")
    .order("location")
    .order("name");
  if (error) throw failAccommodation("load places to stay", error);
  return data.map((a) => ({
    id: a.id,
    name: a.name,
    location: a.location,
    destination: a.destinations?.name ?? null,
    tourCount: new Set(a.tour_stays.map((s) => s.tour_id)).size,
    updatedAt: a.updated_at,
  }));
}

export type AdminAccommodationRecord = {
  id: string;
  name: string;
  location: string;
  description: string;
  destinationId: string | null;
  mediaId: string | null;
  usedBy: UsedBy;
};

export async function getAccommodationForEdit(
  client: NoRushClient,
  id: string,
): Promise<AdminAccommodationRecord | undefined> {
  const { data, error } = await client
    .from("accommodations")
    .select(
      "id, name, location, description, destination_id, media_id, tour_stays(tour:tours(id, title, journey_number))",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw failAccommodation("load the place to stay", error);
  if (!data) return undefined;
  const tours = usedBy(data.tour_stays as unknown as TourRef[]);
  return {
    id: data.id,
    name: data.name,
    location: data.location,
    description: data.description,
    destinationId: data.destination_id,
    mediaId: data.media_id,
    // A tour may stay twice in the same place; list it once.
    usedBy: tours.filter((t, i) => tours.findIndex((u) => u.id === t.id) === i),
  };
}

const accommodationRow = (a: ValidAccommodation) => ({
  name: a.name,
  location: a.location,
  description: a.description,
  destination_id: a.destinationId,
  media_id: a.mediaId,
});

export async function createAccommodation(
  client: NoRushClient,
  accommodation: ValidAccommodation,
): Promise<string> {
  const { data, error } = await client
    .from("accommodations")
    .insert(accommodationRow(accommodation))
    .select("id")
    .single();
  if (error) throw failAccommodation("create the place to stay", error);
  return data.id;
}

export async function updateAccommodation(
  client: NoRushClient,
  id: string,
  accommodation: ValidAccommodation,
): Promise<void> {
  const { error } = await client
    .from("accommodations")
    .update(accommodationRow(accommodation))
    .eq("id", id);
  if (error) throw failAccommodation("save the place to stay", error);
}

/** Deletes an accommodation. The database refuses while a tour stays there (23503). */
export async function deleteAccommodation(client: NoRushClient, id: string): Promise<void> {
  const { error } = await client.from("accommodations").delete().eq("id", id);
  if (error) throw failAccommodation("delete the place to stay", error);
}

export async function listAccommodationOptions(client: NoRushClient): Promise<Option[]> {
  const { data, error } = await client
    .from("accommodations")
    .select("id, name, location")
    .order("location")
    .order("name");
  if (error) throw failAccommodation("load places to stay", error);
  return data.map((a) => ({ id: a.id, label: `${a.location}: ${a.name}` }));
}
