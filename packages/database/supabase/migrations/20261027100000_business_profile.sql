-- Business identity (owner request, 27 October 2026): one record of contact details, social
-- profiles, local SEO and SEO/AI defaults, edited by an ADMIN and shown on the website (footer,
-- WhatsApp buttons, structured data for search engines and AI, privacy page, llms.txt).
-- Everything here is public by nature; only ADMIN may change it.

create table public.business_profile (
  id boolean primary key default true check (id), -- exactly one row

  -- Contact
  brand_name text not null default 'NoRush',
  legal_name text,
  phone text,
  whatsapp text,
  email text,
  privacy_email text,
  hours_note text,

  -- Social profiles (https only)
  instagram_url text,
  facebook_url text,
  youtube_url text,
  linkedin_url text,
  x_url text,
  pinterest_url text,

  -- Local SEO
  address_street text,
  address_locality text,
  address_city text,
  address_region text,
  address_postal_code text,
  address_country text not null default 'IN',
  google_business_url text,
  google_maps_url text,
  -- [{ "day": "monday", "opens": "10:00", "closes": "19:00" }, …]
  opening_hours jsonb not null default '[]',
  service_area text,
  founded_year integer check (founded_year is null or founded_year between 1900 and 2100),
  gstin text check (gstin is null or gstin ~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$'),
  -- [{ "name": "Ministry of Tourism, Government of India", "number": "…" }, …]
  registrations jsonb not null default '[]',

  -- SEO and AI defaults
  site_description text,
  share_media_id uuid references public.media_assets (id) on delete set null,
  about_summary text,
  google_verification text,
  bing_verification text,

  updated_at timestamptz not null default now(),

  constraint business_profile_https_links check (
    coalesce(instagram_url, 'https://') ~ '^https://'
    and coalesce(facebook_url, 'https://') ~ '^https://'
    and coalesce(youtube_url, 'https://') ~ '^https://'
    and coalesce(linkedin_url, 'https://') ~ '^https://'
    and coalesce(x_url, 'https://') ~ '^https://'
    and coalesce(pinterest_url, 'https://') ~ '^https://'
    and coalesce(google_business_url, 'https://') ~ '^https://'
    and coalesce(google_maps_url, 'https://') ~ '^https://'
  )
);

comment on table public.business_profile is 'Business identity shown on the website; a single row edited by ADMIN.';

create trigger business_profile_set_updated_at
  before update on public.business_profile
  for each row execute function public.set_updated_at();

create trigger business_profile_guard_media_kinds before insert or update on public.business_profile
  for each row execute function public.guard_media_kinds('share_media_id', 'image');

create index business_profile_share_media_id_idx on public.business_profile (share_media_id);

-- Starting values match what the website shows today.
insert into public.business_profile (id, site_description, privacy_email) values (
  true,
  'NoRush creates thoughtfully paced holidays for travellers who would rather experience a place than simply cover it.',
  'privacy@norushtrips.com'
);

alter table public.business_profile enable row level security;

create policy "Business profile is public" on public.business_profile
  for select to anon, authenticated using (true);

create policy "Admins update the business profile" on public.business_profile
  for update to authenticated
  using (public.has_role('ADMIN'))
  with check (public.has_role('ADMIN'));
