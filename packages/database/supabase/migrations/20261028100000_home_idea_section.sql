-- The NoRush Idea homepage section (owner request, 28 October 2026; ADR-013 amended): a main
-- photograph with the heading and a short text on it, and three photographed "moments" with a
-- caption each. Editors choose the photos and may override the words; empty fields fall back to
-- the approved copy and bundled images in the website code.

alter table public.site_settings
  add column home_idea_heading text check (char_length(home_idea_heading) <= 80),
  add column home_idea_text text check (char_length(home_idea_text) <= 280),
  add column home_idea_media_id uuid references public.media_assets (id) on delete set null,
  add column home_idea_moment1_media_id uuid references public.media_assets (id) on delete set null,
  add column home_idea_moment1_caption text check (char_length(home_idea_moment1_caption) <= 40),
  add column home_idea_moment2_media_id uuid references public.media_assets (id) on delete set null,
  add column home_idea_moment2_caption text check (char_length(home_idea_moment2_caption) <= 40),
  add column home_idea_moment3_media_id uuid references public.media_assets (id) on delete set null,
  add column home_idea_moment3_caption text check (char_length(home_idea_moment3_caption) <= 40);

comment on column public.site_settings.home_idea_heading is 'The NoRush Idea heading; the approved copy is used when empty.';
comment on column public.site_settings.home_idea_text is 'The NoRush Idea text shown on the main photo; the approved copy is used when empty.';
comment on column public.site_settings.home_idea_media_id is 'The NoRush Idea main photo; the bundled image is used when empty.';
comment on column public.site_settings.home_idea_moment1_media_id is 'First NoRush Idea moment photo.';
comment on column public.site_settings.home_idea_moment2_media_id is 'Second NoRush Idea moment photo.';
comment on column public.site_settings.home_idea_moment3_media_id is 'Third NoRush Idea moment photo.';

create index site_settings_home_idea_media_id_idx on public.site_settings (home_idea_media_id);
create index site_settings_home_idea_moment1_media_id_idx on public.site_settings (home_idea_moment1_media_id);
create index site_settings_home_idea_moment2_media_id_idx on public.site_settings (home_idea_moment2_media_id);
create index site_settings_home_idea_moment3_media_id_idx on public.site_settings (home_idea_moment3_media_id);

drop trigger site_settings_guard_media_kinds on public.site_settings;
create trigger site_settings_guard_media_kinds before insert or update on public.site_settings
  for each row execute function public.guard_media_kinds(
    'home_hero_media_id', 'image', 'home_hero_video_id', 'video',
    'home_idea_media_id', 'image', 'home_idea_moment1_media_id', 'image',
    'home_idea_moment2_media_id', 'image', 'home_idea_moment3_media_id', 'image');
