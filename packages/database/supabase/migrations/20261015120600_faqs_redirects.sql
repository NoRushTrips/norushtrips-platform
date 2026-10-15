-- Search & AI discoverability support (ADR-011): FAQs and stable URLs.

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  tour_id uuid references public.tours (id) on delete cascade,
  destination_id uuid references public.destinations (id) on delete cascade,
  position integer not null default 0,
  question text not null,
  answer text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Each FAQ belongs to exactly one tour or one destination.
  constraint faqs_one_owner check (num_nonnulls(tour_id, destination_id) = 1)
);

create index faqs_tour_idx on public.faqs (tour_id, position) where tour_id is not null;
create index faqs_destination_idx on public.faqs (destination_id, position) where destination_id is not null;

-- Old paths that should permanently redirect, e.g. after a slug changes.
create table public.redirects (
  id uuid primary key default gen_random_uuid(),
  from_path text not null unique check (from_path ~ '^/'),
  to_path text not null check (to_path ~ '^(/|https?://)'),
  status_code smallint not null default 308 check (status_code in (301, 302, 307, 308)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint redirects_not_self check (from_path <> to_path)
);

create trigger faqs_set_updated_at before update on public.faqs
  for each row execute function public.set_updated_at();
create trigger redirects_set_updated_at before update on public.redirects
  for each row execute function public.set_updated_at();
