-- Departures for FIXED_DEPARTURE selling (blueprint §04). FIT trips need no departure.
-- Public display of departures is still an open decision, so they are not publicly readable yet.

create type public.departure_status as enum ('scheduled', 'closed', 'cancelled');

create table public.departures (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid not null references public.tours (id) on delete cascade,
  start_date date not null,
  end_date date not null,
  status public.departure_status not null default 'scheduled',
  capacity integer check (capacity > 0),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint departures_dates check (end_date >= start_date)
);

create index departures_tour_idx on public.departures (tour_id, start_date);

create trigger departures_set_updated_at before update on public.departures
  for each row execute function public.set_updated_at();
