-- Traveller stories (website V1, docs/05 §7: "From people who stayed", shown only when real
-- stories exist). Additive: a new table with the same publishing lifecycle as tours and
-- destinations (ADR-012). Real traveller words and photos: publish only with their permission.

create table public.stories (
  id uuid primary key default gen_random_uuid(),
  quote text not null check (char_length(btrim(quote)) between 1 and 200),
  traveller_name text check (traveller_name is null or char_length(traveller_name) <= 80),
  place text not null check (char_length(btrim(place)) between 1 and 80),
  tour_id uuid references public.tours (id) on delete set null,
  media_id uuid references public.media_assets (id) on delete set null,
  position integer not null default 0,
  publish_status public.publish_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.stories is 'Short traveller stories for the website, in their own words.';
comment on column public.stories.quote is 'The traveller''s words, one or two sentences.';
comment on column public.stories.traveller_name is 'Optional, as the traveller agreed to be named, e.g. "Anita and Raj".';
comment on column public.stories.place is 'Where they stayed, e.g. "Kyoto, Japan".';
comment on column public.stories.tour_id is 'Optional: the journey they took.';
comment on column public.stories.media_id is 'Optional photo of the traveller.';
comment on column public.stories.position is 'Display order, lowest first.';

create index stories_published_order_idx on public.stories (publish_status, position);
create index stories_tour_id_idx on public.stories (tour_id);
create index stories_media_id_idx on public.stories (media_id);

create trigger stories_set_updated_at before update on public.stories
  for each row execute function public.set_updated_at();

create trigger stories_guard_media_kinds before insert or update on public.stories
  for each row execute function public.guard_media_kinds('media_id', 'image');

-- Only an ADMIN may publish or unpublish (ADR-012).
create trigger stories_guard_publishing before insert or update on public.stories
  for each row execute function public.guard_publishing();

alter table public.stories enable row level security;

create policy "Published stories are public" on public.stories
  for select to anon, authenticated using (publish_status = 'published');

create policy "Content editors manage stories" on public.stories
  for all to authenticated
  using (public.can_edit_content())
  with check (public.can_edit_content());
