-- Journey finder and customising (owner decisions, 25 December 2026).
-- Tours get types for the Journeys page filter; an enquiry can be a request to customise a journey
-- for the traveller's own group, with the changes they have in mind.

alter table public.tours
  add column tour_types text[] not null default '{}'
    check (tour_types <@ array['culture', 'nature', 'adventure', 'wildlife', 'food', 'wellness', 'family']);

comment on column public.tours.tour_types is 'Kinds of journey, for the Journeys page filter: culture, nature, adventure, wildlife, food, wellness, family.';

alter table public.trip_requests
  add column customise boolean not null default false,
  add column customise_changes text[] not null default '{}'
    check (customise_changes <@ array['longer', 'shorter', 'slower', 'stays', 'places', 'own_group']);

comment on column public.trip_requests.customise is 'The traveller asked to customise the chosen journey for their own group.';
comment on column public.trip_requests.customise_changes is 'Changes they have in mind: longer, shorter, slower, stays, places, own_group.';

-- save_tour also saves the tour types (same signature, so replaced in place).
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
    tour_types = array(select jsonb_array_elements_text(coalesce(p_tour -> 'tour_types', '[]'))),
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

-- submit_enquiry also records a customisation request (same signature, so replaced in place;
-- its grants are kept).
create or replace function public.submit_enquiry(p_enquiry jsonb, p_attribution jsonb default '{}')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  e jsonb := p_enquiry;
  a jsonb := coalesce(p_attribution, '{}');
  v_email text := nullif(lower(trim(e ->> 'email')), '');
  v_phone text := nullif(trim(e ->> 'phone'), '');
  v_name text := trim(e ->> 'name');
  v_contact_id uuid;
  v_lead_id uuid;
  v_tour_id uuid;
  v_tour_slug text;
  v_tour_title text;
  v_recent integer;
  clip constant integer := 500;
begin
  if v_name is null or v_name = '' then
    raise exception 'name is required' using errcode = '22023';
  end if;
  if v_email is null or v_email !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' then
    raise exception 'a valid email is required' using errcode = '22023';
  end if;
  if v_phone is null or v_phone !~ '^\+[0-9]{8,15}$' then
    raise exception 'a valid phone is required' using errcode = '22023';
  end if;

  -- Match an existing contact by email, then by phone. Existing details are never overwritten;
  -- a missing phone or email is filled in when no other contact already uses it.
  select id into v_contact_id from public.contacts where email = v_email;
  if v_contact_id is null then
    select id into v_contact_id from public.contacts where phone = v_phone;
  end if;

  if v_contact_id is null then
    begin
      insert into public.contacts (full_name, email, phone)
      values (v_name, v_email, v_phone)
      returning id into v_contact_id;
    exception when unique_violation then
      -- A simultaneous first enquiry created the contact; use it.
      select id into v_contact_id from public.contacts where email = v_email or phone = v_phone
      order by (email = v_email) desc limit 1;
    end;
  else
    update public.contacts c set
      email = coalesce(c.email, case when not exists (
        select 1 from public.contacts o where o.email = v_email) then v_email end),
      phone = coalesce(c.phone, case when not exists (
        select 1 from public.contacts o where o.phone = v_phone) then v_phone end)
    where c.id = v_contact_id;
  end if;

  -- Flood guard: at most five enquiries per contact per hour. PT429 makes PostgREST answer
  -- 429 Too Many Requests.
  select count(*) into v_recent
  from public.leads
  where contact_id = v_contact_id and created_at > now() - interval '1 hour';
  if v_recent >= 5 then
    raise exception 'too many enquiries' using errcode = 'PT429';
  end if;

  insert into public.leads (
    contact_id, source, submitted_name, submitted_email, submitted_phone,
    entry_point, landing_path, referrer,
    utm_source, utm_medium, utm_campaign, utm_term, utm_content,
    consent_at, consent_notice_version
  ) values (
    v_contact_id, 'website', v_name, v_email, v_phone,
    case when a ->> 'entry_point' in ('plan_your_trip', 'plan_this_journey') then a ->> 'entry_point' end,
    left(nullif(a ->> 'landing_path', ''), clip),
    left(nullif(a ->> 'referrer', ''), clip),
    left(nullif(a ->> 'utm_source', ''), 200),
    left(nullif(a ->> 'utm_medium', ''), 200),
    left(nullif(a ->> 'utm_campaign', ''), 200),
    left(nullif(a ->> 'utm_term', ''), 200),
    left(nullif(a ->> 'utm_content', ''), 200),
    case when (a ->> 'consent')::boolean then now() end,
    left(nullif(a ->> 'consent_notice_version', ''), 40)
  )
  returning id into v_lead_id;

  -- Journey context: only a published Tour can be attached.
  if nullif(e ->> 'journey_slug', '') is not null then
    select t.id, t.slug, t.title into v_tour_id, v_tour_slug, v_tour_title
    from public.tours t
    where t.slug = e ->> 'journey_slug' and t.publish_status = 'published';
  end if;

  insert into public.trip_requests (
    lead_id, tour_id, tour_slug, tour_title, destination_idea, travel_month, dates_flexible,
    duration, travelling_with, adults, children, priorities, pace, budget, departure_city, notes,
    customise, customise_changes
  ) values (
    v_lead_id, v_tour_id, v_tour_slug, v_tour_title,
    left(nullif(e ->> 'destination_idea', ''), 200),
    nullif(e ->> 'travel_month', '')::date,
    coalesce((e ->> 'dates_flexible')::boolean, false),
    nullif(e ->> 'duration', ''),
    e ->> 'travelling_with',
    (e ->> 'adults')::integer,
    coalesce((e ->> 'children')::integer, 0),
    array(select jsonb_array_elements_text(coalesce(e -> 'priorities', '[]'))),
    nullif(e ->> 'pace', ''),
    nullif(e ->> 'budget', ''),
    left(nullif(e ->> 'departure_city', ''), 80),
    nullif(e ->> 'notes', ''),
    -- A customisation counts only with a journey to customise.
    coalesce((e ->> 'customise')::boolean, false) and v_tour_id is not null,
    case when v_tour_id is null then '{}'::text[] else
      array(select jsonb_array_elements_text(coalesce(e -> 'customise_changes', '[]'))) end
  );

  return v_lead_id;
end;
$$;

