-- Site settings (Phase 10.8, ADR-013 amended): one row of website-wide choices edited in the admin.
-- For now, the homepage hero image and video. The homepage copy stays in the website code.

create table public.site_settings (
  id boolean primary key default true check (id), -- exactly one row
  home_hero_media_id uuid references public.media_assets (id) on delete set null,
  home_hero_video_id uuid references public.media_assets (id) on delete set null,
  updated_at timestamptz not null default now()
);

comment on table public.site_settings is 'Website-wide settings; a single row.';
comment on column public.site_settings.home_hero_media_id is 'Homepage hero image; the bundled image is used when empty.';
comment on column public.site_settings.home_hero_video_id is 'Optional homepage hero video, played over the hero image.';

create index site_settings_home_hero_media_id_idx on public.site_settings (home_hero_media_id);
create index site_settings_home_hero_video_id_idx on public.site_settings (home_hero_video_id);

create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

create trigger site_settings_guard_media_kinds before insert or update on public.site_settings
  for each row execute function public.guard_media_kinds(
    'home_hero_media_id', 'image', 'home_hero_video_id', 'video');

insert into public.site_settings (id) values (true);

alter table public.site_settings enable row level security;

-- Everything here is shown on the public website.
create policy "Site settings are public" on public.site_settings
  for select to anon, authenticated using (true);

create policy "Content editors update site settings" on public.site_settings
  for update to authenticated
  using (public.can_edit_content())
  with check (public.can_edit_content());
