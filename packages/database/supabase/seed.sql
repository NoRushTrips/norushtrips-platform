-- Local development seed (ADR-009). Reproduces the Phase 4–8 mock content so the site looks the
-- same on the database. MOCK DATA — not real journeys, prices or copy. Runs on `pnpm db:reset`.

-- ── Media (bundled placeholder images in apps/web/public) ─────────────────────
insert into public.media_assets (external_url, alt_text) values
  ('/mock/journeys/mountains.svg', 'Placeholder: mountain ridges in mist'),
  ('/mock/journeys/coast.svg', 'Placeholder: coastline with low sun'),
  ('/mock/journeys/forest.svg', 'Placeholder: wooded hills and a lodge'),
  ('/mock/journeys/lake.svg', 'Placeholder: a calm lake below mountains');

-- ── Destinations ─────────────────────────────────────────────────────────────
insert into public.destinations (
  slug, name, summary, intro, overview, point_of_view, point_of_view_principles,
  when_to_go_summary, hero_media_id, display_order, last_reviewed_at, publish_status, published_at
) values (
  'japan', 'Japan',
  'Fewer bases, longer stays: cities, onsen towns and quiet temple mornings.',
  'A country that rewards slowing down: neighbourhoods to walk, food to linger over and mornings worth getting up early for.',
  array[
    'Japan is often planned as a checklist: five cities in ten days, a new hotel every other night and most of the trip spent on trains.',
    'We plan it the other way round. Fewer bases, longer stays and enough unplanned time to find the small places that make a trip memorable.'
  ],
  'Japan is best experienced by settling in. Choose two or three bases, stay long enough to learn your way around, and use day trips rather than hotel changes to see more.',
  array[
    'Two or three bases, not five',
    'At least three nights in each city',
    'Day trips instead of hotel changes',
    'Early mornings at the busiest sights'
  ],
  'Spring and autumn are our favourite times: mild weather, beautiful light and gardens at their best. Book early for both.',
  (select id from public.media_assets where external_url = '/mock/journeys/mountains.svg'),
  1, current_date, 'published', now()
);

-- Card-only destinations: published, but without an intro their detail page is not shown yet.
insert into public.destinations (slug, name, summary, hero_media_id, display_order, publish_status, published_at) values
  ('portugal', 'Portugal', 'Long lunches, small coastal towns and time to stay put.',
    (select id from public.media_assets where external_url = '/mock/journeys/coast.svg'), 2, 'published', now()),
  ('scotland', 'Scotland', 'Island lodges, coastal walks and evenings by the fire.',
    (select id from public.media_assets where external_url = '/mock/journeys/forest.svg'), 3, 'published', now()),
  ('switzerland', 'Switzerland', 'Lakes and mountain villages, reached slowly by train.',
    (select id from public.media_assets where external_url = '/mock/journeys/lake.svg'), 4, 'published', now());

insert into public.destination_qualities (destination_id, position, title, body)
select d.id, q.position, q.title, q.body
from public.destinations d,
  (values
    (1, 'Neighbourhoods over landmarks', 'The best of Tokyo and Kyoto is found street by street, not sight by sight.'),
    (2, 'Food as a reason to stay', 'Markets, counters and small family restaurants reward time and repeat visits.'),
    (3, 'Effortless to get around', 'Fast, reliable trains make day trips easy, so you rarely need to move hotels.'),
    (4, 'Seasons that change everything', 'Blossom, autumn colour and winter onsen each make the same place feel new.')
  ) as q(position, title, body)
where d.slug = 'japan';

insert into public.destination_seasons (destination_id, position, name, months, note, recommended)
select d.id, s.position, s.name, s.months, s.note, s.recommended
from public.destinations d,
  (values
    (1, 'Spring', 'Late March – May', 'Blossom season and mild days. Popular, so plan ahead.', true),
    (2, 'Summer', 'June – August', 'Humid with a rainy season in June. Good for the mountains.', false),
    (3, 'Autumn', 'October – November', 'Clear skies and autumn colour, especially in Kyoto.', true),
    (4, 'Winter', 'December – February', 'Cold and quiet, with crisp light and onsen at their best.', false)
  ) as s(position, name, months, note, recommended)
where d.slug = 'japan';

insert into public.destination_places (destination_id, position, name, suggested_stay, description)
select d.id, p.position, p.name, p.suggested_stay, p.description
from public.destinations d,
  (values
    (1, 'Tokyo', '3–4 nights', 'A city of neighbourhoods, each with its own pace, food and character.'),
    (2, 'Hakone', '2 nights', 'Mountain air, lakes and ryokan evenings, close enough to Tokyo to feel easy.'),
    (3, 'Kyoto', '3–4 nights', 'Temples, gardens and old lanes, best seen early and without hurrying.'),
    (4, 'Kanazawa', '2 nights', 'Gardens, crafts and old districts, with far fewer visitors than Kyoto.')
  ) as p(position, name, suggested_stay, description)
where d.slug = 'japan';

-- ── Tours ────────────────────────────────────────────────────────────────────
insert into public.tours (
  slug, title, journey_number, short_description, summary, duration_days, pace_label, best_season,
  pacing_summary, regions, why_this_journey, pacing_points, highlights, ways_to_tailor,
  who_its_for, whats_included,
  indicative_price_amount, indicative_price_currency, indicative_price_basis, indicative_price_note,
  selling_modes, featured, hero_media_id, last_reviewed_at, publish_status, published_at
) values (
  'japan-unhurried', 'Japan, Unhurried', 1,
  'Three bases instead of six: time for neighbourhood food walks in Tokyo, a slow onsen evening in Hakone and quiet temple mornings in Kyoto.',
  array[
    'A first journey through Japan that resists the urge to see everything. Instead of moving every day or two, you settle into three places and get to know each one properly.',
    'Tokyo is your base for neighbourhoods rather than sights. Hakone slows everything down. Kyoto is given enough time for early mornings, before the crowds, and unplanned afternoons.'
  ],
  10, 'Easygoing', 'Spring · Autumn', 'Tokyo 4N • Hakone 2N • Kyoto 3N',
  array['Tokyo', 'Hakone', 'Kyoto'],
  'Most first-time itineraries try to fit Tokyo, Hakone, Kyoto, Osaka and Hiroshima into ten days. That means a new hotel almost every other night. We keep it to three bases so that more of the holiday is spent being somewhere, not getting there.',
  array['3 bases', 'No one-night stops', 'One bullet train journey per transfer'],
  array[
    'Neighbourhood food walks in Tokyo with a local guide',
    'A night in a ryokan with a private onsen in Hakone',
    'Early-morning temple visits in Kyoto before the crowds',
    'A day trip to Nara, with time to wander rather than rush back',
    'One completely unplanned day in each city'
  ],
  array[
    'Add a night in Kanazawa or Naoshima',
    'Swap the Hakone ryokan for a lakeside hotel',
    'Travel with children: family rooms and shorter days',
    'Upgrade to private guides throughout'
  ],
  'First-time visitors to Japan who would rather know three places well than see six briefly.',
  array['Private airport transfers', 'Reserved bullet train seats', 'Guided food walk and temple mornings', 'Nine nights in three stays'],
  345000.00, 'INR', 'per person, twin sharing',
  'Excludes international flights. The final price depends on dates, hotels and group size.',
  '{FIT}', true,
  (select id from public.media_assets where external_url = '/mock/journeys/mountains.svg'),
  current_date, 'published', now()
);

insert into public.tours (
  slug, title, journey_number, short_description, duration_days, pace_label, best_season,
  pacing_summary, regions, featured, hero_media_id, publish_status, published_at
) values
  ('portugal-quiet-coast', 'Portugal’s Quiet Coast', 2,
    'Lisbon’s hills, then a long stay on the Alentejo coast — markets, long lunches and empty beaches, with no one-night stops.',
    9, 'Relaxed', 'May – October', '2 Bases • No One-Night Stops', array['Lisbon', 'Alentejo'], true,
    (select id from public.media_assets where external_url = '/mock/journeys/coast.svg'), 'published', now()),
  ('scotland-islands-slowly', 'Scotland’s Islands, Slowly', 3,
    'Two island lodges and plenty of time between them: coastal walks, local weavers and evenings by the fire.',
    8, 'Gentle', 'Late Summer', '2 Lodges • Longer Stays', array['Skye', 'Harris'], true,
    (select id from public.media_assets where external_url = '/mock/journeys/forest.svg'), 'published', now());

-- Scotland is also sold as small-group fixed departures (MOCK dates and prices).
update public.tours set selling_modes = '{FIT,FIXED_DEPARTURE}' where slug = 'scotland-islands-slowly';

insert into public.departures (tour_id, start_date, end_date, status, capacity, price_amount, price_currency, notes)
select t.id, d.start_date, d.start_date + (t.duration_days - 1), d.status::public.departure_status,
  d.capacity, d.price_amount, d.price_currency, d.notes
from public.tours t,
  (values
    (date '2027-08-21', 'scheduled', 10, 285000.00, 'INR', 'Lodge rooms held until 1 June.'),
    (date '2027-09-11', 'scheduled', 10, null, null, null)
  ) as d(start_date, status, capacity, price_amount, price_currency, notes)
where t.slug = 'scotland-islands-slowly';

-- A DRAFT tour: must never be visible on the public site (RLS check).
insert into public.tours (
  slug, title, journey_number, short_description, duration_days, pace_label, best_season, pacing_summary
) values (
  'draft-test-journey', 'Draft Test Journey', 99,
  'Draft content for checking that unpublished tours stay private.',
  7, 'Easygoing', 'Any', 'Test only'
);

insert into public.tour_destinations (tour_id, destination_id, is_primary)
select t.id, d.id, true
from public.tours t join public.destinations d on d.slug = case t.slug
  when 'japan-unhurried' then 'japan'
  when 'portugal-quiet-coast' then 'portugal'
  when 'scotland-islands-slowly' then 'scotland'
  when 'draft-test-journey' then 'japan'
end;

insert into public.tour_route_stops (tour_id, position, place, nights, note)
select t.id, r.position, r.place, r.nights, r.note
from public.tours t,
  (values
    (1, 'Tokyo', 4, 'Neighbourhoods, food and design'),
    (2, 'Hakone', 2, 'Mountains, onsen and slow evenings'),
    (3, 'Kyoto', 3, 'Temples, gardens and early mornings')
  ) as r(position, place, nights, note)
where t.slug = 'japan-unhurried';

insert into public.itinerary_days (tour_id, day_number, title, location, description)
select t.id, d.day_number, d.title, d.location, d.description
from public.tours t,
  (values
    (1, 'Arrive in Tokyo', 'Tokyo', 'Private transfer to your hotel. The rest of the day is yours to settle in, with a suggested evening walk nearby.'),
    (2, 'Tokyo by neighbourhood', 'Tokyo', 'A guided half-day through older neighbourhoods and their food stalls. The afternoon is free.'),
    (3, 'Design, gardens and an open afternoon', 'Tokyo', 'A morning among gardens and museums, then an afternoon with nothing planned.'),
    (4, 'Your day in Tokyo', 'Tokyo', 'An unplanned day. We share suggestions; you decide whether to use them.'),
    (5, 'Into the mountains', 'Hakone', 'A short train journey to Hakone and an evening at your ryokan.'),
    (6, 'Hakone at an easy pace', 'Hakone', 'Lake, ropeway and open-air art, or simply the onsen. Dinner at the ryokan.'),
    (7, 'Bullet train to Kyoto', 'Kyoto', 'One transfer by bullet train, arriving in time for a quiet first evening.'),
    (8, 'Kyoto, early', 'Kyoto', 'Temples and gardens in the early morning, before the crowds, with a guide. Afternoon free.'),
    (9, 'Nara, without hurrying back', 'Nara', 'A day trip to Nara with time to wander the park and old streets.'),
    (10, 'Depart', 'Kyoto', 'A slow breakfast, then a private transfer to the airport.')
  ) as d(day_number, title, location, description)
where t.slug = 'japan-unhurried';

insert into public.tour_notes (tour_id, position, label, body)
select t.id, n.position, n.label, n.body
from public.tours t,
  (values
    (1, 'Best time to go', 'Late March to May and October to November.'),
    (2, 'Getting around', 'Private transfers and reserved bullet train seats.'),
    (3, 'Visas', 'Check current visa requirements before booking.'),
    (4, 'Walking', 'Easy city walking; no strenuous activities.')
  ) as n(position, label, body)
where t.slug = 'japan-unhurried';

-- ── Experiences and stays ────────────────────────────────────────────────────
insert into public.experiences (destination_id, title, description, media_id)
select d.id, e.title, e.description, m.id
from public.destinations d,
  (values
    ('Neighbourhood food walk', 'Small eateries and market stalls in Tokyo with a local guide.', '/mock/journeys/lake.svg'),
    ('A ryokan evening', 'Kaiseki dinner and a private onsen, with nowhere else to be.', '/mock/journeys/forest.svg'),
    ('Kyoto before the crowds', 'Temples and gardens at opening time, in quiet light.', '/mock/journeys/mountains.svg')
  ) as e(title, description, media_url)
  join public.media_assets m on m.external_url = e.media_url
where d.slug = 'japan';

insert into public.tour_experiences (tour_id, experience_id, position)
select t.id, e.id, case e.title
  when 'Neighbourhood food walk' then 1 when 'A ryokan evening' then 2 else 3 end
from public.tours t, public.experiences e
where t.slug = 'japan-unhurried';

insert into public.accommodations (destination_id, name, location, description)
select d.id, a.name, a.location, a.description
from public.destinations d,
  (values
    ('A design hotel near quiet streets', 'Tokyo', 'Central but calm, close to the neighbourhoods you will walk.'),
    ('A ryokan with a private onsen', 'Hakone', 'Traditional rooms, dinner in your room and a bath with mountain views.'),
    ('A machiya-style stay', 'Kyoto', 'A restored townhouse feel, a short walk from the old lanes.')
  ) as a(name, location, description)
where d.slug = 'japan';

insert into public.tour_stays (tour_id, accommodation_id, position, nights)
select t.id, a.id, s.position, s.nights
from public.tours t,
  (values (1, 'Tokyo', 4), (2, 'Hakone', 2), (3, 'Kyoto', 3)) as s(position, location, nights)
  join public.accommodations a on a.location = s.location
where t.slug = 'japan-unhurried';

-- ── FAQs (ADR-011). DRAFT copy. ──────────────────────────────────────────────
insert into public.faqs (tour_id, position, question, answer)
select t.id, f.position, f.question, f.answer
from public.tours t,
  (values
    (1, 'Is ten days enough for a first trip to Japan?', 'Yes, if you keep to two or three bases. This journey spends nine nights in three places, so you see more by moving less.'),
    (2, 'Can the journey be tailored?', 'Yes. Start with this route, then adjust the stays, pace and experiences to suit you.')
  ) as f(position, question, answer)
where t.slug = 'japan-unhurried';

insert into public.faqs (destination_id, position, question, answer)
select d.id, f.position, f.question, f.answer
from public.destinations d,
  (values
    (1, 'When is the best time to visit Japan?', 'Spring (late March to May) and autumn (October to November), for mild weather and beautiful light.'),
    (2, 'How many places should I visit in Japan?', 'Two or three bases on a first trip, with day trips rather than frequent hotel changes.')
  ) as f(position, question, answer)
where d.slug = 'japan';

-- ── Redirects (ADR-011): example of keeping old URLs working. ────────────────
insert into public.redirects (from_path, to_path, status_code) values
  ('/journeys/japan', '/journeys/japan-unhurried', 308);

-- ── Local staff accounts (ADR-012). LOCAL DEVELOPMENT ONLY — never used in production. ─
-- Sign in to the admin (http://localhost:3001/login) with:
--   ADMIN    admin@norush.test   / nr-5mh83sBiyGm9AlfE
--   CONTENT  content@norush.test / nr-UAurnRVeDUcnCDLV
--   OPERATIONS ops@norush.test    / nr-ar0jYuVaXALHLF2B
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new
) values
  ('00000000-0000-0000-0000-000000000000', '014ee47c-5e08-4c6b-902e-df1bfec13b9a', 'authenticated', 'authenticated',
   'admin@norush.test', extensions.crypt('nr-5mh83sBiyGm9AlfE', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '9bf270cf-9ad1-449f-93f6-92cb2f854a43', 'authenticated', 'authenticated',
   'content@norush.test', extensions.crypt('nr-UAurnRVeDUcnCDLV', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '5d2f0b8e-3c41-4a7e-9f6d-2b8c1e7a4d90', 'authenticated', 'authenticated',
   'ops@norush.test', extensions.crypt('nr-ar0jYuVaXALHLF2B', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');

insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), u.id, u.id::text,
  jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
  'email', now(), now(), now()
from auth.users u where u.email in ('admin@norush.test', 'content@norush.test', 'ops@norush.test');

insert into public.staff_profiles (id, full_name) values
  ('014ee47c-5e08-4c6b-902e-df1bfec13b9a', 'Local Admin'),
  ('9bf270cf-9ad1-449f-93f6-92cb2f854a43', 'Local Content Editor'),
  ('5d2f0b8e-3c41-4a7e-9f6d-2b8c1e7a4d90', 'Local Operations');

insert into public.staff_roles (user_id, role) values
  ('014ee47c-5e08-4c6b-902e-df1bfec13b9a', 'ADMIN'),
  ('9bf270cf-9ad1-449f-93f6-92cb2f854a43', 'CONTENT'),
  ('5d2f0b8e-3c41-4a7e-9f6d-2b8c1e7a4d90', 'OPERATIONS');
