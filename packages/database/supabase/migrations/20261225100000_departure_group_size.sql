-- Departure group size and bookings counter (owner request, 25 December 2026).
-- capacity is the maximum group size; min_group_size is the fewest travellers the departure runs
-- with; booked_count is the number of places booked, kept by hand in the admin until bookings
-- exist (Phases 13–14), when it can be derived from them instead.

alter table public.departures
  add column min_group_size integer check (min_group_size > 0),
  add column booked_count integer not null default 0 check (booked_count >= 0),
  add constraint departures_min_within_max
    check (min_group_size is null or capacity is null or min_group_size <= capacity),
  add constraint departures_booked_within_max
    check (capacity is null or booked_count <= capacity);

comment on column public.departures.capacity is 'Maximum group size (places).';
comment on column public.departures.min_group_size is 'Minimum group size for the departure to run.';
comment on column public.departures.booked_count is 'Places booked, counted by hand in the admin until bookings exist.';
