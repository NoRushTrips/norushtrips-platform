-- Media assets: structured records for images (blueprint §16). Files live in Supabase Storage
-- (bucket "media"); external_url covers images hosted elsewhere or bundled with the site.

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  storage_path text,
  external_url text,
  alt_text text not null,
  width integer check (width > 0),
  height integer check (height > 0),
  credit text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint media_assets_one_source check ((storage_path is null) <> (external_url is null))
);

comment on table public.media_assets is 'Images and other media, stored in the media bucket or referenced by URL.';
comment on column public.media_assets.alt_text is 'Describes the image for screen readers. Required.';

create trigger media_assets_set_updated_at
  before update on public.media_assets
  for each row execute function public.set_updated_at();
