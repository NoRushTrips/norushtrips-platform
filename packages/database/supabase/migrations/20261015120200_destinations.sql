-- Destinations (blueprint §09): the NoRush point of view on a country or region.

create table public.destinations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  summary text not null,
  intro text,
  overview text[] not null default '{}',
  point_of_view text,
  point_of_view_principles text[] not null default '{}',
  when_to_go_summary text,
  hero_media_id uuid references public.media_assets (id) on delete set null,
  display_order integer not null default 0,
  -- Search & AI discoverability (ADR-011)
  seo_title text,
  seo_description text,
  share_media_id uuid references public.media_assets (id) on delete set null,
  last_reviewed_at date,
  reviewed_by text,
  -- Publishing
  publish_status public.publish_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint destinations_published_has_date
    check (publish_status <> 'published' or published_at is not null)
);

comment on table public.destinations is 'Destination pages: how NoRush thinks a place is worth experiencing.';
comment on column public.destinations.intro is 'Hero introduction. A destination page is only shown once this is written.';

create table public.destination_qualities (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid not null references public.destinations (id) on delete cascade,
  position integer not null default 0,
  title text not null,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (destination_id, position)
);

create table public.destination_seasons (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid not null references public.destinations (id) on delete cascade,
  position integer not null default 0,
  name text not null,
  months text not null,
  note text not null,
  recommended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (destination_id, position)
);

create table public.destination_places (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid not null references public.destinations (id) on delete cascade,
  position integer not null default 0,
  name text not null,
  suggested_stay text not null,
  description text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (destination_id, position)
);

create index destination_qualities_destination_idx on public.destination_qualities (destination_id);
create index destination_seasons_destination_idx on public.destination_seasons (destination_id);
create index destination_places_destination_idx on public.destination_places (destination_id);

create trigger destinations_set_updated_at before update on public.destinations
  for each row execute function public.set_updated_at();
create trigger destination_qualities_set_updated_at before update on public.destination_qualities
  for each row execute function public.set_updated_at();
create trigger destination_seasons_set_updated_at before update on public.destination_seasons
  for each row execute function public.set_updated_at();
create trigger destination_places_set_updated_at before update on public.destination_places
  for each row execute function public.set_updated_at();
