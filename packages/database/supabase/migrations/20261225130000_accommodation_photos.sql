-- Pictures of a place to stay, saved by the hotel-collector agent: several per hotel, for staff
-- review. Files go to a private bucket, not to "media", because most still need the hotel's
-- permission. Additive: a new table, a new bucket and one read policy. Only the agent's save script
-- (service role) writes; content editors read.

create table public.accommodation_photos (
  id uuid primary key default gen_random_uuid(),
  accommodation_id uuid not null references public.accommodations (id) on delete cascade,
  position integer not null check (position > 0),
  caption text not null check (btrim(caption) <> ''),
  source_url text not null check (source_url like 'https://%'),
  source_page text not null check (source_page like 'https://%'),
  credit text not null check (btrim(credit) <> ''),
  license text not null check (btrim(license) <> ''),
  license_url text check (license_url like 'https://%'),
  year_taken integer check (year_taken between 1800 and 2200),
  rights text not null check (rights in ('permission_given', 'free_with_credit', 'ask_hotel')),
  storage_path text not null unique,
  content_type text not null
    check (content_type in ('image/jpeg', 'image/png', 'image/webp', 'image/avif')),
  width integer check (width > 0),
  height integer check (height > 0),
  bytes integer not null check (bytes > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Also the index for finding a place to stay's photos.
  unique (accommodation_id, source_url)
);

comment on table public.accommodation_photos is 'Pictures of a place to stay, saved by the hotel-collector agent for staff review. Never public.';
comment on column public.accommodation_photos.storage_path is 'Path in the private "hotel-research" bucket: <accommodation id>/<hash>.<ext>.';
comment on column public.accommodation_photos.rights is 'ask_hotel: needs the hotel''s written permission before any public use.';

create trigger accommodation_photos_set_updated_at before update on public.accommodation_photos
  for each row execute function public.set_updated_at();

alter table public.accommodation_photos enable row level security;
revoke all on public.accommodation_photos from anon, authenticated;
grant select on public.accommodation_photos to authenticated;

create policy "Content editors read accommodation photos" on public.accommodation_photos
  for select to authenticated using (public.can_edit_content());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'hotel-research',
  'hotel-research',
  false,
  20971520, -- 20 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
);

create policy "Content editors read hotel research photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'hotel-research' and public.can_edit_content());
