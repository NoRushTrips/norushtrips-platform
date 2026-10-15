-- Row Level Security baseline (Phase 9).
-- Every table has RLS on. The public (anon) and signed-in users may READ published content only.
-- No write policies exist yet: all writes are denied until the admin CMS (Phase 10) adds them.
-- Departures have no read policy: their public display is still an open decision.

alter table public.media_assets enable row level security;
alter table public.destinations enable row level security;
alter table public.destination_qualities enable row level security;
alter table public.destination_seasons enable row level security;
alter table public.destination_places enable row level security;
alter table public.tours enable row level security;
alter table public.tour_destinations enable row level security;
alter table public.tour_route_stops enable row level security;
alter table public.itinerary_days enable row level security;
alter table public.tour_notes enable row level security;
alter table public.experiences enable row level security;
alter table public.tour_experiences enable row level security;
alter table public.accommodations enable row level security;
alter table public.tour_stays enable row level security;
alter table public.departures enable row level security;
alter table public.faqs enable row level security;
alter table public.redirects enable row level security;

-- Helpers. SECURITY INVOKER (default) so they never bypass RLS.
create function public.is_published_tour(p_tour_id uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.tours t
    where t.id = p_tour_id and t.publish_status = 'published'
  );
$$;

create function public.is_published_destination(p_destination_id uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.destinations d
    where d.id = p_destination_id and d.publish_status = 'published'
  );
$$;

-- Published parents
create policy "Published destinations are public" on public.destinations
  for select to anon, authenticated using (publish_status = 'published');

create policy "Published tours are public" on public.tours
  for select to anon, authenticated using (publish_status = 'published');

-- Children of published destinations
create policy "Qualities of published destinations are public" on public.destination_qualities
  for select to anon, authenticated using (public.is_published_destination(destination_id));

create policy "Seasons of published destinations are public" on public.destination_seasons
  for select to anon, authenticated using (public.is_published_destination(destination_id));

create policy "Places of published destinations are public" on public.destination_places
  for select to anon, authenticated using (public.is_published_destination(destination_id));

-- Children of published tours
create policy "Destinations of published tours are public" on public.tour_destinations
  for select to anon, authenticated
  using (public.is_published_tour(tour_id) and public.is_published_destination(destination_id));

create policy "Route of published tours is public" on public.tour_route_stops
  for select to anon, authenticated using (public.is_published_tour(tour_id));

create policy "Itineraries of published tours are public" on public.itinerary_days
  for select to anon, authenticated using (public.is_published_tour(tour_id));

create policy "Notes of published tours are public" on public.tour_notes
  for select to anon, authenticated using (public.is_published_tour(tour_id));

create policy "Experiences on published tours are public" on public.tour_experiences
  for select to anon, authenticated using (public.is_published_tour(tour_id));

create policy "Stays on published tours are public" on public.tour_stays
  for select to anon, authenticated using (public.is_published_tour(tour_id));

-- Shared records: visible when used by a published tour.
create policy "Experiences used by published tours are public" on public.experiences
  for select to anon, authenticated
  using (exists (
    select 1 from public.tour_experiences te
    where te.experience_id = experiences.id and public.is_published_tour(te.tour_id)
  ));

create policy "Accommodations used by published tours are public" on public.accommodations
  for select to anon, authenticated
  using (exists (
    select 1 from public.tour_stays ts
    where ts.accommodation_id = accommodations.id and public.is_published_tour(ts.tour_id)
  ));

-- FAQs follow their owner.
create policy "FAQs of published content are public" on public.faqs
  for select to anon, authenticated
  using (
    (tour_id is not null and public.is_published_tour(tour_id))
    or (destination_id is not null and public.is_published_destination(destination_id))
  );

-- Media and redirects carry no private content.
create policy "Media metadata is public" on public.media_assets
  for select to anon, authenticated using (true);

create policy "Redirects are public" on public.redirects
  for select to anon, authenticated using (true);
