-- The hotel-collector agent also adds each picture to the media library, in the hotel's own folder.
-- media_id finds the library copy again; media_added_at stays when that copy is deleted in the
-- admin, so that saving the hotel again does not bring it back. Additive: two nullable columns.

alter table public.accommodation_photos
  add column media_id uuid references public.media_assets (id) on delete set null,
  add column media_added_at timestamptz;
create index accommodation_photos_media_id_idx on public.accommodation_photos (media_id);

comment on column public.accommodation_photos.media_id is 'The copy in the media library; null when not added, or deleted there.';
comment on column public.accommodation_photos.media_added_at is 'When it was added to the media library. Never added a second time.';
