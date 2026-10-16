-- Media uploads (Phase 10.5, ADR-013): content editors upload to, replace in and delete from the
-- public "media" bucket. Reading needs no policy (public bucket).

create policy "Content editors upload media" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and public.can_edit_content());

create policy "Content editors update media" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and public.can_edit_content())
  with check (bucket_id = 'media' and public.can_edit_content());

create policy "Content editors delete media" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and public.can_edit_content());

-- Uploads read back through the API (upsert and delete check the existing object).
create policy "Content editors read media objects" on storage.objects
  for select to authenticated
  using (bucket_id = 'media' and public.can_edit_content());

-- SVG files can carry scripts, so uploads are raster images only. Bundled SVG placeholders are
-- referenced by external_url and are unaffected.
update storage.buckets
set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
where id = 'media';
