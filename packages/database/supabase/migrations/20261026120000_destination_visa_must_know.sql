-- Visa rules and Must know (owner decisions, 26 October 2026). Written once per destination and
-- shown on the destination and on each of its journeys. Visa rules are for Indian passport
-- holders; "last checked" and the official link are shown with them. Must know points are grouped
-- by topic (culture, money, food…).

create type public.visa_requirement as enum ('visa', 'e_visa', 'on_arrival', 'not_required');
create type public.must_know_topic as enum (
  'culture', 'money', 'food', 'health', 'getting_around', 'connectivity', 'other'
);

alter table public.destinations
  add column visa_requirement public.visa_requirement,
  add column visa_how_to_apply text,
  add column visa_processing_time text,
  add column visa_cost text,
  add column visa_official_url text check (visa_official_url is null or visa_official_url ~ '^https://'),
  add column visa_checked_at date;

comment on column public.destinations.visa_requirement is 'Visa for Indian passport holders: visa, e-visa, on arrival or not required.';
comment on column public.destinations.visa_checked_at is 'When the visa rules were last checked against the official source; shown on the page.';

create table public.destination_must_know (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid not null references public.destinations (id) on delete cascade,
  position integer not null default 0,
  topic public.must_know_topic not null,
  body text not null check (char_length(btrim(body)) between 1 and 400),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (destination_id, position)
);

comment on table public.destination_must_know is 'Must know before you go: short points by topic, per destination.';

create index destination_must_know_destination_idx on public.destination_must_know (destination_id);
create trigger destination_must_know_set_updated_at before update on public.destination_must_know
  for each row execute function public.set_updated_at();

alter table public.destination_must_know enable row level security;

-- As for the other parts of a destination: public once published, edited by content editors.
create policy "Must know of published destinations is public" on public.destination_must_know
  for select to anon, authenticated using (public.is_published_destination(destination_id));
create policy "Content editors manage destination_must_know" on public.destination_must_know
  for all to authenticated
  using (public.can_edit_content())
  with check (public.can_edit_content());

-- save_destination also saves the visa fields and the must-know points (new parameter, so the
-- function is replaced).
drop function public.save_destination(uuid, jsonb, jsonb, jsonb, jsonb, jsonb);

create function public.save_destination(
  p_id uuid,
  p_destination jsonb,
  p_qualities jsonb default '[]',
  p_seasons jsonb default '[]',
  p_places jsonb default '[]',
  p_faqs jsonb default '[]',
  p_must_know jsonb default null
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
  insert into public.destination_places (destination_id, position, name, suggested_stay, description)
  select p_id, t.ord, t.r ->> 'name', t.r ->> 'suggested_stay', t.r ->> 'description'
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
$$;

comment on function public.save_destination is 'Saves a destination and its qualities, seasons, places, FAQs and must-know points atomically.';

revoke execute on function public.save_destination from public, anon;
grant execute on function public.save_destination to authenticated;
