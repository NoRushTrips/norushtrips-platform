-- Foundation: shared types and helpers for the content/product domain (Phase 9).

-- Publishing lifecycle for public content.
create type public.publish_status as enum ('draft', 'published', 'archived');

-- Selling modes are only FIT and FIXED_DEPARTURE (blueprint invariant).
create type public.selling_mode as enum ('FIT', 'FIXED_DEPARTURE');

-- Keeps updated_at current on every UPDATE.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

comment on function public.set_updated_at() is 'Trigger: sets updated_at to now() on update.';
