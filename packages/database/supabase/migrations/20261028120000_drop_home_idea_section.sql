-- The NoRush Idea becomes a text section in the website code, in the same layout as The NoRush
-- Way (owner decision, 28 October 2026). Its photos and words are no longer edited in the admin,
-- so the columns added by 20261028100000_home_idea_section go, and the media-kind guard returns to
-- the hero image and video. Their indexes and foreign keys are dropped with the columns.

drop trigger site_settings_guard_media_kinds on public.site_settings;
create trigger site_settings_guard_media_kinds before insert or update on public.site_settings
  for each row execute function public.guard_media_kinds(
    'home_hero_media_id', 'image', 'home_hero_video_id', 'video');

alter table public.site_settings
  drop column home_idea_heading,
  drop column home_idea_text,
  drop column home_idea_media_id,
  drop column home_idea_moment1_media_id,
  drop column home_idea_moment1_caption,
  drop column home_idea_moment2_media_id,
  drop column home_idea_moment2_caption,
  drop column home_idea_moment3_media_id,
  drop column home_idea_moment3_caption;
