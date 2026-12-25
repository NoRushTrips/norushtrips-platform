// Internal hotel research for the admin, saved by the hotel-collector agent
// (agents/hotel-collector). RLS lets only content editors read it, and its photos are in a private
// bucket that is read through signed URLs.
import type { NoRushClient } from "../client";
import { toRepositoryError } from "./errors";

const RESEARCH_BUCKET = "hotel-research";
const SIGNED_URL_SECONDS = 30 * 60;

type Point = { point: string; seen_on: string[] };

/** The record as the agent's save script checks and stores it. */
export type AccommodationResearch = {
  id: string;
  name: string;
  checked_on: string;
  summary: string;
  location: { address?: string | null; city: string; country?: string | null };
  star_rating?: number | null;
  room_count?: string | null;
  check_in?: string | null;
  check_out?: string | null;
  season?: string | null;
  contact?: { phone?: string | null; email?: string | null; website?: string | null };
  dining?: string[];
  amenities?: string[];
  rooms: {
    name: string;
    size_sqm?: number | null;
    bed?: string | null;
    view?: string | null;
    max_guests?: number | null;
  }[];
  ratings: {
    platform: string;
    score: number;
    out_of: number;
    review_count?: number | null;
    url: string;
    checked_on: string;
  }[];
  good: Point[];
  bad: Point[];
  photos: {
    caption: string;
    image_url: string;
    source_page: string;
    credit: string;
    license: string;
    rights: "permission_given" | "free_with_credit" | "ask_hotel";
  }[];
  notes?: string[];
};

export async function getAccommodationResearch(
  client: NoRushClient,
  accommodationId: string,
): Promise<AccommodationResearch | undefined> {
  const { data, error } = await client
    .from("accommodation_research")
    .select("record")
    .eq("accommodation_id", accommodationId)
    .maybeSingle();
  if (error) throw toRepositoryError("load the hotel research", error, "place to stay");
  return data ? (data.record as unknown as AccommodationResearch) : undefined;
}

export type AccommodationPhoto = {
  id: string;
  caption: string;
  credit: string;
  license: string;
  rights: AccommodationResearch["photos"][number]["rights"];
  sourceUrl: string;
  sourcePage: string;
  width: number | null;
  height: number | null;
  /** Signed URL that stops working after 30 minutes; null when the file could not be opened. */
  src: string | null;
};

/** The photos the agent saved for a place to stay, in order. */
export async function listAccommodationPhotos(
  client: NoRushClient,
  accommodationId: string,
): Promise<AccommodationPhoto[]> {
  const { data, error } = await client
    .from("accommodation_photos")
    .select(
      "id, caption, credit, license, rights, source_url, source_page, width, height, storage_path",
    )
    .eq("accommodation_id", accommodationId)
    .order("position")
    .order("created_at");
  if (error) throw toRepositoryError("load the hotel photos", error, "place to stay");
  if (data.length === 0) return [];

  // If storage does not answer, the page still opens and shows the links instead.
  const { data: signed } = await client.storage.from(RESEARCH_BUCKET).createSignedUrls(
    data.map((row) => row.storage_path),
    SIGNED_URL_SECONDS,
  );
  const urls = new Map(signed?.map((file) => [file.path, file.signedUrl || null]));
  return data.map((row) => ({
    id: row.id,
    caption: row.caption,
    credit: row.credit,
    license: row.license,
    rights: row.rights as AccommodationPhoto["rights"],
    sourceUrl: row.source_url,
    sourcePage: row.source_page,
    width: row.width,
    height: row.height,
    src: urls.get(row.storage_path) ?? null,
  }));
}
