-- Lead capture (Phase 11, ADR-016): Contact → Lead → TripRequest from the Plan Your Trip form.
-- The public site writes only through submit_enquiry; it can read none of these tables.
-- Staff read access is a baseline; Phase 12 (CRM) adds editing, stages and assignment.

-- Where an enquiry came from. Every source converges on the same Lead (blueprint §13).
create type public.lead_source as enum ('website', 'email', 'whatsapp', 'phone', 'referral', 'manual');

-- Pipeline stages are decided in Phase 12; enquiries start as 'new'.
create type public.lead_status as enum ('new');

create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(full_name) between 1 and 120),
  email text check (email = lower(email)),
  phone text check (phone ~ '^\+[0-9]{8,15}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint contacts_reachable check (email is not null or phone is not null)
);

create unique index contacts_email_key on public.contacts (email) where email is not null;
create unique index contacts_phone_key on public.contacts (phone) where phone is not null;

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references public.contacts (id) on delete restrict,
  source public.lead_source not null,
  status public.lead_status not null default 'new',
  assigned_to uuid references public.staff_profiles (id) on delete set null,
  -- What the visitor entered, kept as given even if the Contact is later edited or merged.
  submitted_name text not null,
  submitted_email text,
  submitted_phone text,
  -- Source attribution (Phase 11 acceptance criteria).
  entry_point text check (entry_point in ('plan_your_trip', 'plan_this_journey')),
  landing_path text,
  referrer text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_term text,
  utm_content text,
  -- Privacy notice shown at submission (DPDP Act): when and which version.
  consent_at timestamptz,
  consent_notice_version text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index leads_contact_idx on public.leads (contact_id, created_at desc);
create index leads_status_idx on public.leads (status, created_at desc);

create table public.trip_requests (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  -- Journey context: the Tour reference plus its title and slug at the time of the enquiry.
  -- The master Tour is never modified (blueprint §04).
  tour_id uuid references public.tours (id) on delete set null,
  tour_slug text,
  tour_title text,
  destination_idea text,
  travel_month date check (travel_month is null or extract(day from travel_month) = 1),
  dates_flexible boolean not null default false,
  duration text check (duration in ('up_to_1_week', '1_to_2_weeks', '2_to_3_weeks', 'over_3_weeks', 'not_sure')),
  travelling_with text not null
    check (travelling_with in ('solo', 'couple', 'family', 'friends', 'extended_family')),
  adults integer not null check (adults between 1 and 20),
  children integer not null default 0 check (children between 0 and 10),
  priorities text[] not null default '{}'
    check (priorities <@ array['food', 'nature', 'culture', 'comfort', 'rest', 'wildlife', 'children', 'occasion']),
  pace text check (pace in ('easy', 'balanced', 'more')),
  budget text check (budget in ('under_150k', '150k_300k', '300k_500k', 'over_500k', 'not_sure')),
  departure_city text,
  notes text check (length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index trip_requests_lead_idx on public.trip_requests (lead_id);
create index trip_requests_tour_idx on public.trip_requests (tour_id);

create trigger contacts_set_updated_at before update on public.contacts
  for each row execute function public.set_updated_at();
create trigger leads_set_updated_at before update on public.leads
  for each row execute function public.set_updated_at();
create trigger trip_requests_set_updated_at before update on public.trip_requests
  for each row execute function public.set_updated_at();

alter table public.contacts enable row level security;
alter table public.leads enable row level security;
alter table public.trip_requests enable row level security;

create policy "Staff read contacts" on public.contacts
  for select to authenticated using (public.is_staff());
create policy "Staff read leads" on public.leads
  for select to authenticated using (public.is_staff());
create policy "Staff read trip requests" on public.trip_requests
  for select to authenticated using (public.is_staff());

-- ── submit_enquiry ───────────────────────────────────────────────────────────
-- The one way the public site records an enquiry. SECURITY DEFINER so anonymous visitors can
-- write without any table access; it validates everything itself and reveals nothing about
-- existing contacts. Returns the new lead id.
create function public.submit_enquiry(p_enquiry jsonb, p_attribution jsonb default '{}')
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
    duration, travelling_with, adults, children, priorities, pace, budget, departure_city, notes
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
    nullif(e ->> 'notes', '')
  );

  return v_lead_id;
end;
$$;

comment on function public.submit_enquiry is 'Records a Plan Your Trip enquiry as Contact → Lead → TripRequest. The only public write path.';

revoke execute on function public.submit_enquiry from public;
grant execute on function public.submit_enquiry to anon, authenticated;
