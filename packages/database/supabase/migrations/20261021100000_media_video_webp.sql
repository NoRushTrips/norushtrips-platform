-- Media: videos and WebP (Phase 10.8, ADR-013 amended).
-- The library holds images and videos. Uploaded images are converted to WebP by the admin before
-- they are stored. Tours and destinations may have a hero video, shown over the hero image, which
-- stays required as its poster and fallback.

create type public.media_kind as enum ('image', 'video');

alter table public.media_assets
  add column kind public.media_kind not null default 'image';

comment on column public.media_assets.kind is 'image or video. Set at upload and never changed.';
comment on column public.media_assets.alt_text is 'Describes the image or video for screen readers. Required.';

alter table public.tours
  add column hero_video_id uuid references public.media_assets (id) on delete set null;
alter table public.destinations
  add column hero_video_id uuid references public.media_assets (id) on delete set null;

comment on column public.tours.hero_video_id is 'Optional hero video, played over the hero image.';
comment on column public.destinations.hero_video_id is 'Optional hero video, played over the hero image.';

create index tours_hero_video_id_idx on public.tours (hero_video_id);
create index destinations_hero_video_id_idx on public.destinations (hero_video_id);

-- Image slots take images and video slots take videos. Arguments are pairs: column, kind.
create function public.guard_media_kinds()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  media_id uuid;
begin
  for i in 0 .. tg_nargs - 1 by 2 loop
    media_id := (to_jsonb(new) ->> tg_argv[i])::uuid;
    if media_id is not null and not exists (
      select 1 from public.media_assets m
      where m.id = media_id and m.kind = tg_argv[i + 1]::public.media_kind
    ) then
      raise exception '% only takes media of kind %', tg_argv[i], tg_argv[i + 1] using errcode = '23514';
    end if;
  end loop;
  return new;
end;
$$;

create trigger tours_guard_media_kinds before insert or update on public.tours
  for each row execute function public.guard_media_kinds(
    'hero_media_id', 'image', 'share_media_id', 'image', 'hero_video_id', 'video');
create trigger destinations_guard_media_kinds before insert or update on public.destinations
  for each row execute function public.guard_media_kinds(
    'hero_media_id', 'image', 'share_media_id', 'image', 'hero_video_id', 'video');
create trigger experiences_guard_media_kinds before insert or update on public.experiences
  for each row execute function public.guard_media_kinds('media_id', 'image');
create trigger accommodations_guard_media_kinds before insert or update on public.accommodations
  for each row execute function public.guard_media_kinds('media_id', 'image');

-- Videos are compressed by the editor before upload (MP4 or WebM, up to 50 MB, Supabase's
-- per-file limit on the free plan). Images arrive in their original format and are replaced by
-- WebP; SVG stays excluded (ADR-013).
update storage.buckets
set file_size_limit = 52428800, -- 50 MB
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm']
where id = 'media';

-- The save functions also save the hero video (same signatures, so replaced in place).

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

create or replace function public.save_destination(
  p_id uuid,
  p_destination jsonb,
  p_qualities jsonb default '[]',
  p_seasons jsonb default '[]',
  p_places jsonb default '[]',
  p_faqs jsonb default '[]'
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

  update public.destinations set
    name = p_destination ->> 'name',
    slug = p_destination ->> 'slug',
    summary = p_destination ->> 'summary',
    intro = nullif(p_destination ->> 'intro', ''),
    overview = array(select jsonb_array_elements_text(coalesce(p_destination -> 'overview', '[]'))),
    point_of_view = nullif(p_destination ->> 'point_of_view', ''),
    point_of_view_principles = array(
      select jsonb_array_elements_text(coalesce(p_destination -> 'point_of_view_principles', '[]'))
    ),
    when_to_go_summary = nullif(p_destination ->> 'when_to_go_summary', ''),
    hero_media_id = nullif(p_destination ->> 'hero_media_id', '')::uuid,
    hero_video_id = nullif(p_destination ->> 'hero_video_id', '')::uuid,
    share_media_id = nullif(p_destination ->> 'share_media_id', '')::uuid,
    display_order = coalesce((p_destination ->> 'display_order')::integer, 0),
    seo_title = nullif(p_destination ->> 'seo_title', ''),
    seo_description = nullif(p_destination ->> 'seo_description', ''),
    last_reviewed_at = nullif(p_destination ->> 'last_reviewed_at', '')::date,
    reviewed_by = nullif(p_destination ->> 'reviewed_by', '')
  where id = p_id;

  if not found then
    raise exception 'Destination not found' using errcode = 'P0002';
  end if;

  delete from public.destination_qualities where destination_id = p_id;
  insert into public.destination_qualities (destination_id, position, title, body)
  select p_id, t.ord, t.r ->> 'title', t.r ->> 'body'
  from jsonb_array_elements(p_qualities) with ordinality as t (r, ord);

  delete from public.destination_seasons where destination_id = p_id;
  insert into public.destination_seasons (destination_id, position, name, months, note, recommended)
  select p_id, t.ord, t.r ->> 'name', t.r ->> 'months', t.r ->> 'note',
    coalesce((t.r ->> 'recommended')::boolean, false)
  from jsonb_array_elements(p_seasons) with ordinality as t (r, ord);

  delete from public.destination_places where destination_id = p_id;
  insert into public.destination_places (destination_id, position, name, suggested_stay, description)
  select p_id, t.ord, t.r ->> 'name', t.r ->> 'suggested_stay', t.r ->> 'description'
  from jsonb_array_elements(p_places) with ordinality as t (r, ord);

  delete from public.faqs where destination_id = p_id;
  insert into public.faqs (destination_id, position, question, answer)
  select p_id, t.ord, t.r ->> 'question', t.r ->> 'answer'
  from jsonb_array_elements(p_faqs) with ordinality as t (r, ord);
end;
$$;
