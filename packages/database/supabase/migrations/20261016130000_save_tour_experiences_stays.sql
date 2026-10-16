-- save_tour also saves a tour's experiences and stays (Phase 10.4). The signature changes, so the
-- function is replaced. Passing null for p_experiences or p_stays leaves them unchanged.

drop function public.save_tour(uuid, jsonb, jsonb, jsonb, jsonb, jsonb, uuid);

create function public.save_tour(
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
  insert into public.itinerary_days (tour_id, day_number, title, location, description)
  select p_id, (t.r ->> 'day_number')::integer, t.r ->> 'title', t.r ->> 'location', t.r ->> 'description'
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

comment on function public.save_tour is 'Saves a tour and its route, itinerary, notes, FAQs, experiences, stays and primary destination atomically.';

revoke execute on function public.save_tour from public, anon;
grant execute on function public.save_tour to authenticated;
