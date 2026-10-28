// Homepage data for the public site: the hero image and video, and The NoRush Idea photos and
// words, chosen in the admin (ADR-013).
import {
  getHomeHero as readHomeHero,
  getHomeIdea as readHomeIdea,
  type HomeHeroRecord,
  type HomeIdeaRecord,
} from "@norush/database";
import { publicDb } from "@/lib/db";

export async function getHomeHero(): Promise<HomeHeroRecord> {
  return readHomeHero(publicDb());
}

export async function getHomeIdea(): Promise<HomeIdeaRecord> {
  return readHomeIdea(publicDb());
}
