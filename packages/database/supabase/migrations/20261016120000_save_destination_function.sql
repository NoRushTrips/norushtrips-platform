-- Atomic destination save (ADR-008): a destination's fields and its qualities, seasons, places and
-- FAQs are saved in one transaction. SECURITY INVOKER: the caller's RLS permissions apply.
-- Publishing status is not changed here; status changes go through the publishing guard.

create function public.save_destination(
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

comment on function public.save_destination is 'Saves a destination and its qualities, seasons, places and FAQs atomically.';

revoke execute on function public.save_destination from public, anon;
grant execute on function public.save_destination to authenticated;
