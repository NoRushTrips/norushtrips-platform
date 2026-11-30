// Traveller stories: published ones for the website (RLS: anyone may read published stories),
// and every story for content editors in the admin.
import type { PublishStatus, ValidStory } from "@norush/domain";
import type { NoRushClient } from "../client";
import { toImage, type Image } from "../media";
import { toRepositoryError } from "./errors";

type PgError = Parameters<typeof toRepositoryError>[1];
const fail = (action: string, error: PgError) => toRepositoryError(action, error, "story");

const MEDIA = "storage_path, external_url, alt_text";

export type StoryRecord = {
  quote: string;
  travellerName?: string;
  place: string;
  photo?: Image;
};

/** Published stories, in display order, for the website. */
export async function listPublishedStories(client: NoRushClient, limit = 3): Promise<StoryRecord[]> {
  const { data, error } = await client
    .from("stories")
    .select(`id, quote, traveller_name, place, media:media_assets(${MEDIA})`)
    .eq("publish_status", "published")
    .order("position")
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error) throw fail("load stories", error);
  return data.map((s) => ({
    quote: s.quote,
    travellerName: s.traveller_name ?? undefined,
    place: s.place,
    photo: toImage(client, s.media),
  }));
}

export type AdminStoryListItem = {
  id: string;
  quote: string;
  travellerName: string | null;
  place: string;
  position: number;
  status: PublishStatus;
};

export async function listStoriesForAdmin(client: NoRushClient): Promise<AdminStoryListItem[]> {
  const { data, error } = await client
    .from("stories")
    .select("id, quote, traveller_name, place, position, publish_status")
    .order("position")
    .order("created_at");
  if (error) throw fail("load stories", error);
  return data.map((s) => ({
    id: s.id,
    quote: s.quote,
    travellerName: s.traveller_name,
    place: s.place,
    position: s.position,
    status: s.publish_status,
  }));
}

export type AdminStoryRecord = ValidStory & { id: string; status: PublishStatus };

export async function getStoryForEdit(
  client: NoRushClient,
  id: string,
): Promise<AdminStoryRecord | undefined> {
  const { data, error } = await client
    .from("stories")
    .select("id, quote, traveller_name, place, tour_id, media_id, position, publish_status")
    .eq("id", id)
    .maybeSingle();
  if (error) throw fail("load the story", error);
  if (!data) return undefined;
  return {
    id: data.id,
    quote: data.quote,
    travellerName: data.traveller_name,
    place: data.place,
    tourId: data.tour_id,
    mediaId: data.media_id,
    position: data.position,
    status: data.publish_status,
  };
}

const storyRow = (s: ValidStory) => ({
  quote: s.quote,
  traveller_name: s.travellerName,
  place: s.place,
  tour_id: s.tourId,
  media_id: s.mediaId,
  position: s.position,
});

/** Creates a story as a draft. */
export async function createStory(client: NoRushClient, story: ValidStory): Promise<string> {
  const { data, error } = await client.from("stories").insert(storyRow(story)).select("id").single();
  if (error) throw fail("create the story", error);
  return data.id;
}

export async function updateStory(client: NoRushClient, id: string, story: ValidStory): Promise<void> {
  const { error } = await client.from("stories").update(storyRow(story)).eq("id", id);
  if (error) throw fail("save the story", error);
}

export async function setStoryStatus(
  client: NoRushClient,
  id: string,
  status: PublishStatus,
): Promise<void> {
  const { error } = await client.from("stories").update({ publish_status: status }).eq("id", id);
  if (error) throw fail("change the status", error);
}

export async function deleteStory(client: NoRushClient, id: string): Promise<void> {
  const { error } = await client.from("stories").delete().eq("id", id);
  if (error) throw fail("delete the story", error);
}

/** Journeys a story can be linked to, in journey-number order. */
export async function listStoryTourOptions(
  client: NoRushClient,
): Promise<{ id: string; label: string }[]> {
  const { data, error } = await client.from("tours").select("id, title").order("journey_number");
  if (error) throw fail("load journeys", error);
  return data.map((t) => ({ id: t.id, label: t.title }));
}
