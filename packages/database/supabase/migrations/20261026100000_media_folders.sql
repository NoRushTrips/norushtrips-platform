-- Media folders (Phase 10.8, ADR-013 amended): content editors organise the media library into
-- nested folders. A file sits in at most one folder (none = the top level). Folders are for the
-- admin only; the public site never reads them.

create table public.media_folders (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 60 and position('/' in name) = 0),
  parent_id uuid references public.media_folders (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.media_folders is 'Folders that organise the media library in the admin. Nested through parent_id.';

-- Names are unique among siblings, ignoring case (top-level folders count as siblings too).
create unique index media_folders_unique_name
  on public.media_folders (parent_id, lower(btrim(name))) nulls not distinct;
create index media_folders_parent_id_idx on public.media_folders (parent_id);

create trigger media_folders_set_updated_at
  before update on public.media_folders
  for each row execute function public.set_updated_at();

-- A folder stays where it was created, so folders can never form a loop.
create function public.media_folders_keep_parent()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.parent_id is distinct from old.parent_id then
    raise exception 'A folder cannot be moved' using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger media_folders_keep_parent before update on public.media_folders
  for each row execute function public.media_folders_keep_parent();

-- Deleting a folder that still holds files or folders is refused (on delete restrict).
alter table public.media_assets
  add column folder_id uuid references public.media_folders (id) on delete restrict;
create index media_assets_folder_id_idx on public.media_assets (folder_id);

comment on column public.media_assets.folder_id is 'Folder in the admin media library; null = top level.';

alter table public.media_folders enable row level security;

create policy "Staff read media folders" on public.media_folders
  for select to authenticated using (public.is_staff());

create policy "Content editors create media folders" on public.media_folders
  for insert to authenticated with check (public.can_edit_content());

create policy "Content editors rename media folders" on public.media_folders
  for update to authenticated
  using (public.can_edit_content())
  with check (public.can_edit_content());

create policy "Content editors delete media folders" on public.media_folders
  for delete to authenticated using (public.can_edit_content());
