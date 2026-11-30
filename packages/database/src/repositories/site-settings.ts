// Site settings: a single row of website-wide choices (ADR-013). Public pages read it; content
// editors change it in the admin (RLS).
import type { ValidHomeSettings } from "@norush/domain";
import type { NoRushClient } from "../client";
import { toImage, type Image } from "../media";
import { toRepositoryError } from "./errors";

const MEDIA = "storage_path, external_url, alt_text";

type MediaRow = {
  storage_path: string | null;
  external_url: string | null;
  alt_text: string;
} | null;

export type HomeHeroRecord = { image?: Image; video?: Image };

/** The homepage hero image and video chosen in the admin; either may be missing. */
export async function getHomeHero(client: NoRushClient): Promise<HomeHeroRecord> {
  const { data, error } = await client
    .from("site_settings")
    .select(
      `image:media_assets!site_settings_home_hero_media_id_fkey(${MEDIA}),
      video:media_assets!site_settings_home_hero_video_id_fkey(${MEDIA})`,
    )
    .maybeSingle();
  if (error) throw new Error(`Site settings: reading the homepage hero failed: ${error.message}`);
  const row = data as unknown as { image: MediaRow; video: MediaRow } | null;
  return { image: toImage(client, row?.image ?? null), video: toImage(client, row?.video ?? null) };
}

export async function getHomeSettingsForEdit(client: NoRushClient): Promise<ValidHomeSettings> {
  const { data, error } = await client
    .from("site_settings")
    .select("home_hero_media_id, home_hero_video_id")
    .maybeSingle();
  if (error) throw toRepositoryError("load the homepage settings", error, "setting");
  return {
    heroMediaId: data?.home_hero_media_id ?? null,
    heroVideoId: data?.home_hero_video_id ?? null,
  };
}

export async function updateHomeSettings(
  client: NoRushClient,
  settings: ValidHomeSettings,
): Promise<void> {
  const { data, error } = await client
    .from("site_settings")
    .update({
      home_hero_media_id: settings.heroMediaId,
      home_hero_video_id: settings.heroVideoId,
    })
    .eq("id", true)
    .select("id");
  if (error) throw toRepositoryError("save the homepage settings", error, "setting");
  if (data.length === 0)
    throw toRepositoryError(
      "save the homepage settings",
      { code: "42501", message: "" },
      "setting",
    );
}
