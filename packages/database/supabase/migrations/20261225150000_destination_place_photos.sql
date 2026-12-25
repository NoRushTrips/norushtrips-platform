-- Destination place photos (owner request, 25 December 2026): each "Places worth time" row can
-- have one photo, shown on the destination page's place cards. Optional, so existing places stay valid.

alter table public.destination_places
  add column media_id uuid references public.media_assets (id) on delete set null;

create index destination_places_media_idx on public.destination_places (media_id);

comment on column public.destination_places.media_id is 'The place''s photo.';

-- save_destination also saves the place photo (same signature, so replaced in place).
create or replace function public.save_destination(p_id uuid, p_destination jsonb, p_qualities jsonb DEFAULT '[]'::jsonb, p_seasons jsonb DEFAULT '[]'::jsonb, p_places jsonb DEFAULT '[]'::jsonb, p_faqs jsonb DEFAULT '[]'::jsonb, p_must_know jsonb DEFAULT NULL::jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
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
    reviewed_by = nullif(p_destination ->> 'reviewed_by', ''),
    visa_requirement = nullif(p_destination ->> 'visa_requirement', '')::public.visa_requirement,
    visa_how_to_apply = nullif(p_destination ->> 'visa_how_to_apply', ''),
    visa_processing_time = nullif(p_destination ->> 'visa_processing_time', ''),
    visa_cost = nullif(p_destination ->> 'visa_cost', ''),
    visa_official_url = nullif(p_destination ->> 'visa_official_url', ''),
    visa_checked_at = nullif(p_destination ->> 'visa_checked_at', '')::date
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
  insert into public.destination_places (destination_id, position, name, suggested_stay, description, media_id)
  select p_id, t.ord, t.r ->> 'name', t.r ->> 'suggested_stay', t.r ->> 'description',
    nullif(t.r ->> 'media_id', '')::uuid
  from jsonb_array_elements(p_places) with ordinality as t (r, ord);

  -- Must know: null leaves the points unchanged.
  if p_must_know is not null then
    delete from public.destination_must_know where destination_id = p_id;
    insert into public.destination_must_know (destination_id, position, topic, body)
    select p_id, t.ord, (t.r ->> 'topic')::public.must_know_topic, t.r ->> 'body'
    from jsonb_array_elements(p_must_know) with ordinality as t (r, ord);
  end if;

  delete from public.faqs where destination_id = p_id;
  insert into public.faqs (destination_id, position, question, answer)
  select p_id, t.ord, t.r ->> 'question', t.r ->> 'answer'
  from jsonb_array_elements(p_faqs) with ordinality as t (r, ord);
end;
$function$;

