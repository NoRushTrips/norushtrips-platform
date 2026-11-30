// Homepage data for the public site: the hero image and video chosen in the admin (ADR-013).
import { getHomeHero as readHomeHero, type HomeHeroRecord } from "@norush/database";
import { publicDb } from "@/lib/db";

export async function getHomeHero(): Promise<HomeHeroRecord> {
  return readHomeHero(publicDb());
}
