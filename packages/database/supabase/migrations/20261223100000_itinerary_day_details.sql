-- Itinerary day details (owner request, 23 December 2026): each day can have a subtitle, one
-- photo, the distance and travel time, the altitude, where the night is spent and the meals.
-- All optional, so existing days stay valid.

alter table public.itinerary_days
  add column subtitle text,
  add column media_id uuid references public.media_assets (id) on delete set null,
  add column distance text check (char_length(distance) <= 40),
  add column travel_time text check (char_length(travel_time) <= 40),
  add column altitude_m integer check (altitude_m between 0 and 9000),
  add column stay text check (char_length(stay) <= 120),
  add column meals text[] not null default '{}' check (meals <@ array['B', 'L', 'D']);

create index itinerary_days_media_idx on public.itinerary_days (media_id);

comment on column public.itinerary_days.subtitle is 'One supporting line under the day title.';
comment on column public.itinerary_days.media_id is 'The day''s photo.';
comment on column public.itinerary_days.distance is 'Distance travelled that day, as written, e.g. "120 km".';
comment on column public.itinerary_days.travel_time is 'Time on the road that day, as written, e.g. "4–5 hrs".';
comment on column public.itinerary_days.altitude_m is 'Altitude of the day''s place, in metres; the website also shows feet.';
comment on column public.itinerary_days.stay is 'Where the night is spent: an accommodation''s name or any text, e.g. "Camp at Pangong".';
comment on column public.itinerary_days.meals is 'Meals included: B (breakfast), L (lunch), D (dinner).';

-- save_tour also saves the new day fields (same signature, so replaced in place).
create or replace function public.save_tour(
  p_id uuid,
  p_tour jsonb,
  p_route jsonb default '[]',
  p_itinerary jsonb default '[]',
  p_notes jsonb default '[]',
  p_faqs jsonb default '[]',
  p_primary_destination_id uuid default null,
  p_experiences jsonb default null,
  p_stays jsonb default null
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not public.can_edit_content() then
    raise exception 'Not allowed to edit content' using errcode = '42501';
  end if;

  update public.tours set
    title = p_tour ->> 'title',
    slug = p_tour ->> 'slug',
    journey_number = (p_tour ->> 'journey_number')::integer,
    short_description = p_tour ->> 'short_description',
    summary = array(select jsonb_array_elements_text(coalesce(p_tour -> 'summary', '[]'))),
    duration_days = (p_tour ->> 'duration_days')::integer,
    pace_label = p_tour ->> 'pace_label',
    best_season = p_tour ->> 'best_season',
    pacing_summary = p_tour ->> 'pacing_summary',
    regions = array(select jsonb_array_elements_text(coalesce(p_tour -> 'regions', '[]'))),
    why_this_journey = nullif(p_tour ->> 'why_this_journey', ''),
    pacing_points = array(select jsonb_array_elements_text(coalesce(p_tour -> 'pacing_points', '[]'))),
    highlights = array(select jsonb_array_elements_text(coalesce(p_tour -> 'highlights', '[]'))),
    ways_to_tailor = array(select jsonb_array_elements_text(coalesce(p_tour -> 'ways_to_tailor', '[]'))),
    who_its_for = nullif(p_tour ->> 'who_its_for', ''),
    whats_included = array(select jsonb_array_elements_text(coalesce(p_tour -> 'whats_included', '[]'))),
    whats_excluded = array(select jsonb_array_elements_text(coalesce(p_tour -> 'whats_excluded', '[]'))),
    -- Read as text and cast straight to numeric: no floating point (ADR-010).
    indicative_price_amount = nullif(p_tour ->> 'indicative_price_amount', '')::numeric(14, 2),
    indicative_price_currency = nullif(p_tour ->> 'indicative_price_currency', ''),
    indicative_price_basis = nullif(p_tour ->> 'indicative_price_basis', ''),
    indicative_price_note = nullif(p_tour ->> 'indicative_price_note', ''),
    selling_modes = array(
      select m::public.selling_mode
      from jsonb_array_elements_text(coalesce(p_tour -> 'selling_modes', '["FIT"]')) as m
    ),
    featured = coalesce((p_tour ->> 'featured')::boolean, false),
    hero_media_id = nullif(p_tour ->> 'hero_media_id', '')::uuid,
    hero_video_id = nullif(p_tour ->> 'hero_video_id', '')::uuid,
    seo_title = nullif(p_tour ->> 'seo_title', ''),
    seo_description = nullif(p_tour ->> 'seo_description', ''),
    last_reviewed_at = nullif(p_tour ->> 'last_reviewed_at', '')::date,
    reviewed_by = nullif(p_tour ->> 'reviewed_by', '')
  where id = p_id;

  if not found then
    raise exception 'Tour not found' using errcode = 'P0002';
  end if;

  delete from public.tour_route_stops where tour_id = p_id;
  insert into public.tour_route_stops (tour_id, position, place, nights, note)
  select p_id, t.ord, t.r ->> 'place', (t.r ->> 'nights')::integer, nullif(t.r ->> 'note', '')
  from jsonb_array_elements(p_route) with ordinality as t (r, ord);

  delete from public.itinerary_days where tour_id = p_id;
  insert into public.itinerary_days (
    tour_id, day_number, title, location, description,
    subtitle, media_id, distance, travel_time, altitude_m, stay, meals
  )
  select
    p_id,
    (t.r ->> 'day_number')::integer,
    t.r ->> 'title',
    t.r ->> 'location',
    t.r ->> 'description',
    nullif(t.r ->> 'subtitle', ''),
    nullif(t.r ->> 'media_id', '')::uuid,
    nullif(t.r ->> 'distance', ''),
    nullif(t.r ->> 'travel_time', ''),
    nullif(t.r ->> 'altitude_m', '')::integer,
    nullif(t.r ->> 'stay', ''),
    array(select jsonb_array_elements_text(coalesce(t.r -> 'meals', '[]')))
  from jsonb_array_elements(p_itinerary) as t (r);

  delete from public.tour_notes where tour_id = p_id;
  insert into public.tour_notes (tour_id, position, label, body)
  select p_id, t.ord, t.r ->> 'label', t.r ->> 'body'
  from jsonb_array_elements(p_notes) with ordinality as t (r, ord);

  delete from public.faqs where tour_id = p_id;
  insert into public.faqs (tour_id, position, question, answer)
  select p_id, t.ord, t.r ->> 'question', t.r ->> 'answer'
  from jsonb_array_elements(p_faqs) with ordinality as t (r, ord);

  -- Experiences and stays: null leaves them unchanged.
  if p_experiences is not null then
    delete from public.tour_experiences where tour_id = p_id;
    insert into public.tour_experiences (tour_id, experience_id, position)
    select p_id, (t.r ->> 'experience_id')::uuid, t.ord
    from jsonb_array_elements(p_experiences) with ordinality as t (r, ord);
  end if;

  if p_stays is not null then
    delete from public.tour_stays where tour_id = p_id;
    insert into public.tour_stays (tour_id, accommodation_id, position, nights)
    select p_id, (t.r ->> 'accommodation_id')::uuid, t.ord, (t.r ->> 'nights')::integer
    from jsonb_array_elements(p_stays) with ordinality as t (r, ord);
  end if;

  -- Primary destination; other destination links are kept.
  delete from public.tour_destinations where tour_id = p_id and is_primary;
  if p_primary_destination_id is not null then
    insert into public.tour_destinations (tour_id, destination_id, is_primary)
    values (p_id, p_primary_destination_id, true)
    on conflict (tour_id, destination_id) do update set is_primary = true;
  end if;
end;
$$;
