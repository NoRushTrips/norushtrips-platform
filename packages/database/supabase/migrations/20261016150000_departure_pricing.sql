-- Departures management (Phase 10.6). Blueprint §04: fixed departures have dates, capacity,
-- inventory and pricing. Inventory (seats sold) arrives with bookings.

-- Optional price for one departure; when empty, the tour's indicative price applies.
-- Exact decimal, never floating point (ADR-010).
alter table public.departures
  add column price_amount numeric(14, 2) check (price_amount > 0),
  add column price_currency text check (price_currency ~ '^[A-Z]{3}$'),
  add constraint departures_price_complete
    check ((price_amount is null) = (price_currency is null)),
  add constraint departures_one_per_day unique (tour_id, start_date);

-- Every staff member may read tours, including drafts: OPERATIONS manages their departures, and
-- sales and trip design will build on them. Writing stays with content editors.
create policy "Staff read tours" on public.tours
  for select to authenticated
  using (public.is_staff());
