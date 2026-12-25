-- Hotel research for the admin: what the hotel-collector agent found about a place to stay (rooms,
-- ratings, good and bad points, photo links, contacts, notes). Internal only: no public policy, and
-- photo links stay here because media_assets is publicly readable. Additive: a new table.

create table public.accommodation_research (
  accommodation_id uuid primary key references public.accommodations (id) on delete cascade,
  record_id text not null unique check (record_id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  checked_on date not null,
  record jsonb not null check (jsonb_typeof(record) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.accommodation_research is 'Internal research about a place to stay, saved by the hotel-collector agent. Never public.';
comment on column public.accommodation_research.record_id is 'The record''s stable id, e.g. "lchang-nang-retreat-nubra".';
comment on column public.accommodation_research.checked_on is 'The day the facts and ratings were checked.';
comment on column public.accommodation_research.record is 'The full record; its format is in agents/hotel-collector/SKILL.md.';

create trigger accommodation_research_set_updated_at before update on public.accommodation_research
  for each row execute function public.set_updated_at();

alter table public.accommodation_research enable row level security;
revoke all on public.accommodation_research from anon, authenticated;
grant select on public.accommodation_research to authenticated;

create policy "Content editors read accommodation research" on public.accommodation_research
  for select to authenticated using (public.can_edit_content());
