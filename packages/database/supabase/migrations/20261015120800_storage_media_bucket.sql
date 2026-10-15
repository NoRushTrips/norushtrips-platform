-- Storage scaffolding: a public bucket for website imagery (blueprint §16).
-- Public buckets serve files by URL without read policies. Uploads are not allowed yet:
-- write policies for staff arrive with the admin CMS (Phase 10). Private media uses a
-- separate bucket with signed URLs when needed.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  10485760, -- 10 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml']
)
on conflict (id) do nothing;
