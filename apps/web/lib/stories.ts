// Traveller stories for the public site: published ones only (RLS), up to three.
import { listPublishedStories, type StoryRecord } from "@norush/database";
import { publicDb } from "@/lib/db";

export type { StoryRecord };

export async function getStories(): Promise<StoryRecord[]> {
  return listPublishedStories(publicDb(), 3);
}
