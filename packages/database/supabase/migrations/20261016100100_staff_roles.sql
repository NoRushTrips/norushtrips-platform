-- Staff, roles and permission helpers (blueprint §17, ADR-012).

create type public.staff_role as enum (
  'ADMIN', 'CONTENT', 'SALES', 'TRIP_DESIGNER', 'OPERATIONS', 'FINANCE'
);

-- One profile per staff member, linked to their Supabase Auth user.
create table public.staff_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.staff_roles (
  user_id uuid not null references public.staff_profiles (id) on delete cascade,
  role public.staff_role not null,
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

create trigger staff_profiles_set_updated_at before update on public.staff_profiles
  for each row execute function public.set_updated_at();

alter table public.staff_profiles enable row level security;
alter table public.staff_roles enable row level security;

-- Permission helpers. SECURITY DEFINER so policies can check roles without exposing staff_roles;
-- they only ever answer for the current user (auth.uid()).
create function public.has_role(p_role public.staff_role)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.staff_roles r
    join public.staff_profiles p on p.id = r.user_id
    where r.user_id = (select auth.uid()) and r.role = p_role and p.is_active
  );
$$;

create function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.staff_profiles p
    where p.id = (select auth.uid()) and p.is_active
  );
$$;

-- Who may edit website content (ADR-012).
create function public.can_edit_content()
returns boolean
language sql
stable
set search_path = ''
as $$
  select public.has_role('ADMIN') or public.has_role('CONTENT');
$$;

revoke execute on function public.has_role(public.staff_role) from anon;
revoke execute on function public.is_staff() from anon;
revoke execute on function public.can_edit_content() from anon;

-- Staff can see their own profile and roles; ADMIN can see everyone's.
create policy "Staff read own profile; admins read all" on public.staff_profiles
  for select to authenticated using (id = (select auth.uid()) or public.has_role('ADMIN'));

create policy "Staff read own roles; admins read all" on public.staff_roles
  for select to authenticated using (user_id = (select auth.uid()) or public.has_role('ADMIN'));
