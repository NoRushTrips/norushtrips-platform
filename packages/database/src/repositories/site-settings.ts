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

export type HomeIdeaMomentRecord = { image?: Image; caption?: string };
export type HomeIdeaRecord = {
  heading?: string;
  text?: string;
  image?: Image;
  /** Always three, in order; each part may be missing. */
  moments: HomeIdeaMomentRecord[];
};

/** The NoRush Idea photos and words chosen in the admin; anything missing falls back on the page. */
export async function getHomeIdea(client: NoRushClient): Promise<HomeIdeaRecord> {
  const { data, error } = await client
    .from("site_settings")
    .select(
      `home_idea_heading, home_idea_text,
      home_idea_moment1_caption, home_idea_moment2_caption, home_idea_moment3_caption,
      image:media_assets!site_settings_home_idea_media_id_fkey(${MEDIA}),
      moment1:media_assets!site_settings_home_idea_moment1_media_id_fkey(${MEDIA}),
      moment2:media_assets!site_settings_home_idea_moment2_media_id_fkey(${MEDIA}),
      moment3:media_assets!site_settings_home_idea_moment3_media_id_fkey(${MEDIA})`,
    )
    .maybeSingle();
  if (error) throw new Error(`Site settings: reading The NoRush Idea failed: ${error.message}`);
  const row = data as unknown as {
    home_idea_heading: string | null;
    home_idea_text: string | null;
    home_idea_moment1_caption: string | null;
    home_idea_moment2_caption: string | null;
    home_idea_moment3_caption: string | null;
    image: MediaRow;
    moment1: MediaRow;
    moment2: MediaRow;
    moment3: MediaRow;
  } | null;
  return {
    heading: row?.home_idea_heading ?? undefined,
    text: row?.home_idea_text ?? undefined,
    image: toImage(client, row?.image ?? null),
    moments: [
      { image: toImage(client, row?.moment1 ?? null), caption: row?.home_idea_moment1_caption },
      { image: toImage(client, row?.moment2 ?? null), caption: row?.home_idea_moment2_caption },
      { image: toImage(client, row?.moment3 ?? null), caption: row?.home_idea_moment3_caption },
    ].map((m) => ({ image: m.image, caption: m.caption ?? undefined })),
  };
}

export async function getHomeSettingsForEdit(client: NoRushClient): Promise<ValidHomeSettings> {
  const { data, error } = await client
    .from("site_settings")
    .select(
      `home_hero_media_id, home_hero_video_id, home_idea_heading, home_idea_text,
      home_idea_media_id, home_idea_moment1_media_id, home_idea_moment1_caption,
      home_idea_moment2_media_id, home_idea_moment2_caption,
      home_idea_moment3_media_id, home_idea_moment3_caption`,
    )
    .maybeSingle();
  if (error) throw toRepositoryError("load the homepage settings", error, "setting");
  return {
    heroMediaId: data?.home_hero_media_id ?? null,
    heroVideoId: data?.home_hero_video_id ?? null,
    ideaHeading: data?.home_idea_heading ?? null,
    ideaText: data?.home_idea_text ?? null,
    ideaMediaId: data?.home_idea_media_id ?? null,
    ideaMoments: [
      { mediaId: data?.home_idea_moment1_media_id, caption: data?.home_idea_moment1_caption },
      { mediaId: data?.home_idea_moment2_media_id, caption: data?.home_idea_moment2_caption },
      { mediaId: data?.home_idea_moment3_media_id, caption: data?.home_idea_moment3_caption },
    ].map((m) => ({ mediaId: m.mediaId ?? null, caption: m.caption ?? null })),
  };
}

export async function updateHomeSettings(
  client: NoRushClient,
  settings: ValidHomeSettings,
): Promise<void> {
  const [m1, m2, m3] = settings.ideaMoments;
  const { data, error } = await client
    .from("site_settings")
    .update({
      home_hero_media_id: settings.heroMediaId,
      home_hero_video_id: settings.heroVideoId,
      home_idea_heading: settings.ideaHeading,
      home_idea_text: settings.ideaText,
      home_idea_media_id: settings.ideaMediaId,
      home_idea_moment1_media_id: m1?.mediaId ?? null,
      home_idea_moment1_caption: m1?.caption ?? null,
      home_idea_moment2_media_id: m2?.mediaId ?? null,
      home_idea_moment2_caption: m2?.caption ?? null,
      home_idea_moment3_media_id: m3?.mediaId ?? null,
      home_idea_moment3_caption: m3?.caption ?? null,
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
