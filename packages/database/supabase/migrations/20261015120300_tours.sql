-- Tours (blueprint §06, §10). "Tour" is the internal entity; the public site presents it as a Journey.

create table public.tours (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  journey_number integer not null unique check (journey_number > 0),
  short_description text not null,
  summary text[] not null default '{}',
  duration_days integer not null check (duration_days > 0),
  pace_label text not null,
  best_season text not null,
  pacing_summary text not null,
  regions text[] not null default '{}',
  why_this_journey text,
  pacing_points text[] not null default '{}',
  highlights text[] not null default '{}',
  ways_to_tailor text[] not null default '{}',
  who_its_for text,
  whats_included text[] not null default '{}',
  -- Indicative price: numeric, never floating point (ADR-010).
  indicative_price_amount numeric(14, 2) check (indicative_price_amount >= 0),
  indicative_price_currency char(3) check (indicative_price_currency ~ '^[A-Z]{3}$'),
  indicative_price_basis text,
  indicative_price_note text,
  selling_modes public.selling_mode[] not null default '{FIT}',
  featured boolean not null default false,
  hero_media_id uuid references public.media_assets (id) on delete set null,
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
  constraint tours_price_amount_and_currency
    check ((indicative_price_amount is null) = (indicative_price_currency is null)),
  constraint tours_has_selling_mode check (cardinality(selling_modes) > 0),
  constraint tours_published_has_date
    check (publish_status <> 'published' or published_at is not null)
);

comment on table public.tours is 'Recommended journeys (internal: Tour). A FIT Trip is cloned from a Tour later.';
comment on column public.tours.journey_number is 'Public sequence number, shown as "01".';

-- Destinations a tour belongs to; is_primary drives the card geography.
create table public.tour_destinations (
  tour_id uuid not null references public.tours (id) on delete cascade,
  destination_id uuid not null references public.destinations (id) on delete cascade,
  position integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (tour_id, destination_id)
);

create unique index tour_destinations_one_primary
  on public.tour_destinations (tour_id) where is_primary;
create index tour_destinations_destination_idx on public.tour_destinations (destination_id);

-- Bases on the route, in order.
create table public.tour_route_stops (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tours (id) on delete cascade,
  position integer not null default 0,
  place text not null,
  nights integer not null check (nights > 0),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tour_id, position)
);

create table public.itinerary_days (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tours (id) on delete cascade,
  day_number integer not null check (day_number > 0),
  title text not null,
  location text not null,
  description text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tour_id, day_number)
);

-- "Good to know" notes.
create table public.tour_notes (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tours (id) on delete cascade,
  position integer not null default 0,
  label text not null,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tour_id, position)
);

create index tour_route_stops_tour_idx on public.tour_route_stops (tour_id);
create index itinerary_days_tour_idx on public.itinerary_days (tour_id);
create index tour_notes_tour_idx on public.tour_notes (tour_id);

create trigger tours_set_updated_at before update on public.tours
  for each row execute function public.set_updated_at();
create trigger tour_route_stops_set_updated_at before update on public.tour_route_stops
  for each row execute function public.set_updated_at();
create trigger itinerary_days_set_updated_at before update on public.itinerary_days
  for each row execute function public.set_updated_at();
create trigger tour_notes_set_updated_at before update on public.tour_notes
  for each row execute function public.set_updated_at();
