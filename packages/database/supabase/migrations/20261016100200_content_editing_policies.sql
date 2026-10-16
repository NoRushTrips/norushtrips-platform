-- Content editing for staff (Phase 10, ADR-012).
-- Public read policies from the RLS baseline stay as they are; these add staff access.
-- Content editors (ADMIN, CONTENT) can read every record, including drafts, and write content.

do $$
declare
  t text;
begin
  foreach t in array array[
    'media_assets', 'destinations', 'destination_qualities', 'destination_seasons',
    'destination_places', 'tours', 'tour_destinations', 'tour_route_stops', 'itinerary_days',
    'tour_notes', 'experiences', 'tour_experiences', 'accommodations', 'tour_stays', 'faqs',
    'redirects'
  ]
  loop
    execute format(
      'create policy "Content editors manage %1$s" on public.%1$I
         for all to authenticated
         using (public.can_edit_content())
         with check (public.can_edit_content())',
      t
    );
  end loop;
end;
$$;

-- Departures are operational: content editors and OPERATIONS manage them; not public.
create policy "Staff manage departures" on public.departures
  for all to authenticated
  using (public.can_edit_content() or public.has_role('OPERATIONS'))
  with check (public.can_edit_content() or public.has_role('OPERATIONS'));

-- Publishing guard (ADR-012): only an ADMIN may move content into or out of "published".
-- Runs for every client, so the rule holds even if the admin UI is bypassed. Database-owner
-- sessions (migrations, seed) have no auth.uid() and are not restricted.
create function public.guard_publishing()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  was_published boolean := tg_op = 'UPDATE' and old.publish_status = 'published';
  is_published boolean := new.publish_status = 'published';
begin
  if (was_published or is_published)
     and (tg_op = 'INSERT' or old.publish_status is distinct from new.publish_status)
     and (select auth.uid()) is not null
     and not public.has_role('ADMIN') then
    raise exception 'Only an ADMIN can publish or unpublish content'
      using errcode = '42501';
  end if;

  if is_published and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end;
$$;

create trigger tours_guard_publishing before insert or update on public.tours
  for each row execute function public.guard_publishing();

create trigger destinations_guard_publishing before insert or update on public.destinations
  for each row execute function public.guard_publishing();
