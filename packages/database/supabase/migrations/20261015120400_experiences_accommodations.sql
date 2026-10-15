-- Experiences and accommodations, reusable across tours, with ordered join tables.

create table public.experiences (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid references public.destinations (id) on delete set null,
  title text not null,
  description text not null,
  media_id uuid references public.media_assets (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tour_experiences (
  tour_id uuid not null references public.tours (id) on delete cascade,
  experience_id uuid not null references public.experiences (id) on delete cascade,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (tour_id, experience_id)
);

create table public.accommodations (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid references public.destinations (id) on delete set null,
  name text not null,
  location text not null,
  description text not null,
  media_id uuid references public.media_assets (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.accommodations.name is 'May be descriptive (e.g. "A ryokan with a private onsen") until a property is confirmed.';

-- A stay on a tour: which accommodation, for how many nights, in route order.
create table public.tour_stays (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tours (id) on delete cascade,
  accommodation_id uuid not null references public.accommodations (id) on delete restrict,
  position integer not null default 0,
  nights integer not null check (nights > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tour_id, position)
);

create index experiences_destination_idx on public.experiences (destination_id);
create index tour_experiences_experience_idx on public.tour_experiences (experience_id);
create index accommodations_destination_idx on public.accommodations (destination_id);
create index tour_stays_tour_idx on public.tour_stays (tour_id);
create index tour_stays_accommodation_idx on public.tour_stays (accommodation_id);

create trigger experiences_set_updated_at before update on public.experiences
  for each row execute function public.set_updated_at();
create trigger accommodations_set_updated_at before update on public.accommodations
  for each row execute function public.set_updated_at();
create trigger tour_stays_set_updated_at before update on public.tour_stays
  for each row execute function public.set_updated_at();
