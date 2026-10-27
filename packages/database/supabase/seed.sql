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

-- ── Vietnam (added 21 October 2026): a full destination and journey, left in DRAFT so they go
-- through review and publishing in the admin. MOCK prices; copy to be reviewed. ─────────────
insert into public.destinations (
  slug, name, summary, intro, overview, point_of_view, point_of_view_principles,
  when_to_go_summary, hero_media_id, display_order, last_reviewed_at
) values (
  'vietnam', 'Vietnam',
  'Old quarters, limestone valleys and a lantern-lit town worth staying in.',
  'A long, narrow country that is easy to rush from end to end, and far better when you choose a few places and give them time.',
  array[
    'Vietnam is usually sold as a single sweep from Hanoi to Ho Chi Minh City: six or seven stops, an overnight boat and a flight every few days.',
    'We plan it in pieces instead. Pick one region, or two linked by a single short flight, and stay long enough to fall into the rhythm of markets, cafés and evening walks.'
  ],
  'Vietnam is best experienced one region at a time. Base yourself in a few places, travel early in the day, and leave afternoons open for the long lunches and slow walks that make the country memorable.',
  array[
    'One or two regions, not the whole country',
    'At least two nights everywhere you stay',
    'One internal flight at most',
    'Mornings out, afternoons unhurried'
  ],
  'February to April is our favourite time for the north and centre together: mild, mostly dry days in both Hanoi and Hoi An. Each region has its own weather, so the best time depends on where you go.',
  (select id from public.media_assets where external_url = '/mock/journeys/coast.svg'),
  5, current_date
);

insert into public.destination_qualities (destination_id, position, title, body)
select d.id, q.position, q.title, q.body
from public.destinations d,
  (values
    (1, 'Food on every corner', 'Street kitchens, morning markets and family restaurants make every meal part of the journey.'),
    (2, 'Landscapes that ask you to slow down', 'Limestone valleys, rice fields and rivers are best seen by bicycle or boat, at walking pace.'),
    (3, 'Old towns made for evenings', 'Hanoi''s Old Quarter and Hoi An''s lanes come alive after dark, when the heat drops and the lanterns go on.'),
    (4, 'Warm, easy hospitality', 'Small family-run stays and guides who are glad to share their own favourite places.')
  ) as q(position, title, body)
where d.slug = 'vietnam';

insert into public.destination_seasons (destination_id, position, name, months, note, recommended)
select d.id, s.position, s.name, s.months, s.note, s.recommended
from public.destinations d,
  (values
    (1, 'Spring', 'February – April', 'Mild and mostly dry in both Hanoi and Hoi An. Our favourite time for this route.', true),
    (2, 'Summer', 'May – August', 'Hot and humid. Showers in the north; the central coast is dry and good for beaches.', false),
    (3, 'Autumn', 'September – November', 'Lovely in the north, but the central coast has its rainy season, with flooding possible in Hoi An.', false),
    (4, 'Winter', 'December – January', 'Cool, often grey days in Hanoi; the central coast dries out towards late January.', false)
  ) as s(position, name, months, note, recommended)
where d.slug = 'vietnam';

insert into public.destination_places (destination_id, position, name, suggested_stay, description)
select d.id, p.position, p.name, p.suggested_stay, p.description
from public.destinations d,
  (values
    (1, 'Hanoi', '3 nights', 'Lakes, old streets and some of the best food in the country, best explored on foot in the early morning.'),
    (2, 'Ninh Binh', '2–3 nights', 'Limestone peaks rising out of rice fields, quietest at dawn from a small rowing boat.'),
    (3, 'Hoi An', '4–5 nights', 'A lantern-lit old town with tailors, cafés and countryside a short bicycle ride away.'),
    (4, 'Hue', '2 nights', 'The old imperial city, with its tombs and pagodas along the Perfume River.')
  ) as p(position, name, suggested_stay, description)
where d.slug = 'vietnam';

insert into public.faqs (destination_id, position, question, answer)
select d.id, f.position, f.question, f.answer
from public.destinations d,
  (values
    (1, 'When is the best time to visit Vietnam?', 'It depends on the region. For Hanoi and Hoi An together, February to April is usually the most comfortable.'),
    (2, 'How much of Vietnam can I see in two weeks?', 'One or two regions, comfortably. Trying to cover the whole country in two weeks means a new hotel every other night.')
  ) as f(position, question, answer)
where d.slug = 'vietnam';

insert into public.tours (
  slug, title, journey_number, short_description, summary, duration_days, pace_label, best_season,
  pacing_summary, regions, why_this_journey, pacing_points, highlights, ways_to_tailor,
  who_its_for, whats_included,
  indicative_price_amount, indicative_price_currency, indicative_price_basis, indicative_price_note,
  selling_modes, featured, hero_media_id, last_reviewed_at
) values (
  'vietnam-north-to-centre', 'Vietnam, North to Centre', 4,
  'Three stays and one short flight: Hanoi''s early-morning streets, rowing through the limestone valleys of Ninh Binh and five unhurried nights in Hoi An.',
  array[
    'A first journey through Vietnam that leaves the far south for another trip. Instead of a stop every night or two, you settle into three places and see them properly.',
    'Hanoi is for street food and lakeside mornings. Ninh Binh slows everything down among rice fields and karst peaks. Hoi An gets five nights, so there is time for the old town, the countryside and the beach.'
  ],
  11, 'Easygoing', 'February – April', 'Hanoi 3N • Ninh Binh 2N • Hoi An 5N',
  array['Hanoi', 'Ninh Binh', 'Hoi An'],
  'Many itineraries cover Hanoi, Halong Bay, Hue, Hoi An, Saigon and the Mekong Delta in under two weeks, with an internal flight every few days. We keep to the north and centre, with one short flight, so more of the holiday is spent being somewhere rather than getting there.',
  array['3 bases', 'No one-night stops', 'One short internal flight'],
  array[
    'An early-morning street food walk in Hanoi''s Old Quarter',
    'Rowing through Tam Coc''s rice fields and caves at dawn',
    'Cycling the countryside around Hoi An to a family farm',
    'A cooking class with produce from the morning market',
    'A completely unplanned day in Hoi An'
  ],
  array[
    'Add two nights in Hue on the way to Hoi An',
    'Spend a night on a small boat in Lan Ha Bay',
    'Finish with three nights on a quiet beach near Hoi An',
    'Travel with children: family rooms and shorter days'
  ],
  'First-time visitors to Vietnam who would rather know three places well than tick off the whole country.',
  array['Private airport and road transfers', 'Domestic flight from Hanoi to Da Nang', 'Guided food walk, boat trip and countryside cycle', 'Ten nights in three stays'],
  185000.00, 'INR', 'per person, twin sharing',
  'Excludes international flights and visa fees. The final price depends on dates, hotels and group size.',
  '{FIT}', false,
  (select id from public.media_assets where external_url = '/mock/journeys/forest.svg'),
  current_date
);

insert into public.tour_destinations (tour_id, destination_id, is_primary)
select t.id, d.id, true
from public.tours t, public.destinations d
where t.slug = 'vietnam-north-to-centre' and d.slug = 'vietnam';

insert into public.tour_route_stops (tour_id, position, place, nights, note)
select t.id, r.position, r.place, r.nights, r.note
from public.tours t,
  (values
    (1, 'Hanoi', 3, 'Street food, lakes and early mornings'),
    (2, 'Ninh Binh', 2, 'Rice fields, karst peaks and quiet rivers'),
    (3, 'Hoi An', 5, 'Old town, countryside and the coast')
  ) as r(position, place, nights, note)
where t.slug = 'vietnam-north-to-centre';

insert into public.itinerary_days (tour_id, day_number, title, location, description)
select t.id, d.day_number, d.title, d.location, d.description
from public.tours t,
  (values
    (1, 'Arrive in Hanoi', 'Hanoi', 'Private transfer to your hotel near the Old Quarter. The rest of the day is yours to settle in.'),
    (2, 'Hanoi before breakfast', 'Hanoi', 'An early walk around Hoan Kiem Lake and a guided street food breakfast. The afternoon is free.'),
    (3, 'Your day in Hanoi', 'Hanoi', 'An unplanned day. We share suggestions for museums, cafés and quieter neighbourhoods; you decide.'),
    (4, 'Into the limestone country', 'Ninh Binh', 'A two-hour drive south to a small lodge among the rice fields, with the afternoon to rest.'),
    (5, 'Tam Coc at dawn', 'Ninh Binh', 'A rowing boat through rice fields and caves before the day boats arrive, then cycling back for a long lunch.'),
    (6, 'Fly to the centre', 'Hoi An', 'Back to Hanoi for the short flight to Da Nang, then a private transfer to Hoi An in time for the evening lanterns.'),
    (7, 'Hoi An, early', 'Hoi An', 'The old town with a guide before the day visitors, then a free afternoon.'),
    (8, 'Countryside by bicycle', 'Hoi An', 'Flat lanes through vegetable gardens and rice fields to a family farm, with lunch there.'),
    (9, 'Market and kitchen', 'Hoi An', 'The morning market, then a cooking class with what you bought.'),
    (10, 'Your day in Hoi An', 'Hoi An', 'An unplanned day: the beach, a tailor, or nothing at all.'),
    (11, 'Depart', 'Hoi An', 'A slow breakfast, then a private transfer to Da Nang airport.')
  ) as d(day_number, title, location, description)
where t.slug = 'vietnam-north-to-centre';

insert into public.tour_notes (tour_id, position, label, body)
select t.id, n.position, n.label, n.body
from public.tours t,
  (values
    (1, 'Best time to go', 'February to April, when Hanoi and Hoi An are both mild and mostly dry.'),
    (2, 'Getting around', 'Private road transfers and one domestic flight from Hanoi to Da Nang.'),
    (3, 'Visas', 'Check current e-visa requirements before booking.'),
    (4, 'Walking', 'Easy walking and gentle, flat cycling; no strenuous activities.')
  ) as n(position, label, body)
where t.slug = 'vietnam-north-to-centre';

insert into public.faqs (tour_id, position, question, answer)
select t.id, f.position, f.question, f.answer
from public.tours t,
  (values
    (1, 'Why not include Halong Bay and the south?', 'Fitting them in would mean more flights and one-night stops. They make a good second journey, or can be added if you have more time.'),
    (2, 'Can the journey be tailored?', 'Yes. Start with this route, then adjust the stays, pace and experiences to suit you.')
  ) as f(position, question, answer)
where t.slug = 'vietnam-north-to-centre';

-- ── Ladakh and Spiti (added 21 October 2026): two high-altitude destinations with one journey
-- each, left in DRAFT for review and publishing in the admin. MOCK prices; copy, altitudes and
-- permit notes to be checked before publishing. ─────────────────────────────────────────────
insert into public.destinations (
  slug, name, summary, intro, overview, point_of_view, point_of_view_principles,
  when_to_go_summary, hero_media_id, display_order, last_reviewed_at
) values (
  'ladakh', 'Ladakh',
  'High desert valleys, quiet monasteries and the time your body needs at altitude.',
  'A high, dry land between the Himalaya and the Karakoram, where the best thing you can do on arrival is nothing at all.',
  array[
    'Ladakh is often planned as a road trip against the clock: land in Leh, cross Khardung La the next day and race between Nubra and Pangong with a few hours at each.',
    'At 3,500 metres and higher, that pace is not only tiring but risky. We give the first days to rest and short walks, keep road days to one at a time and stay at least two nights everywhere.'
  ],
  'Ladakh is best experienced by letting the altitude set the pace. Arrive, rest, and only then go higher; the valleys, monasteries and villages are still there on day three.',
  array[
    'Two full days in Leh before going higher',
    'At least two nights everywhere you stay',
    'One high pass at a time',
    'Short walks, long views'
  ],
  'June to September is the season: the high passes are open, days are warm and the monsoon that soaks most of India rarely reaches here. May and early October are quieter, with cold nights.',
  (select id from public.media_assets where external_url = '/mock/journeys/mountains.svg'),
  6, current_date
), (
  'spiti', 'Spiti',
  'A remote high valley of mud-brick villages and old monasteries, reached slowly.',
  'A cold desert valley on the edge of Tibet, best reached the long way round, climbing a little each day.',
  array[
    'Spiti is usually done as a rushed loop: long drives every day, one night in each place and the highest villages squeezed into a single afternoon.',
    'We take the gentler route in through Kinnaur, gaining height over several days, and stay two or three nights in each place so there is time to walk to the villages rather than just drive through them.'
  ],
  'Spiti is best experienced by arriving gradually. Climb through Kinnaur, settle into Kaza for a few days, and leave the high villages for mornings when you feel ready for them.',
  array[
    'Climb gradually through Kinnaur',
    'At least two nights everywhere you stay',
    'Three nights in Kaza, the heart of the valley',
    'Village walks over viewpoint stops'
  ],
  'June to September is the time to go, when both roads into the valley are open and the villages are busy with the short summer. The road over Kunzum La usually closes by mid-October.',
  (select id from public.media_assets where external_url = '/mock/journeys/mountains.svg'),
  7, current_date
);

insert into public.destination_qualities (destination_id, position, title, body)
select d.id, q.position, q.title, q.body
from public.destinations d,
  (values
    ('ladakh', 1, 'Monasteries in the landscape', 'Thiksey, Hemis and Alchi sit in the valleys as they have for centuries, quietest in the early morning.'),
    ('ladakh', 2, 'Space and light', 'Wide, dry valleys under very clear skies, with some of the best stargazing in India.'),
    ('ladakh', 3, 'Village homestays', 'Ladakhi families open their homes, kitchens and apricot orchards to guests.'),
    ('ladakh', 4, 'Dry when India is wet', 'The high mountains keep the monsoon out, so July and August are good months here.'),
    ('spiti', 1, 'Villages above the clouds', 'Langza, Komic and Kibber sit above 4,000 metres, with fossils, farms and wide views.'),
    ('spiti', 2, 'A thousand years of monasteries', 'Tabo, founded in 996, and the hilltop monasteries of Key and Dhankar are still lived in.'),
    ('spiti', 3, 'The journey itself', 'The road through Kinnaur follows the Sutlej and Spiti rivers through apple orchards and gorges.'),
    ('spiti', 4, 'Few visitors, simple stays', 'Small guesthouses and homestays, run by families who know the valley well.')
  ) as q(slug, position, title, body)
where d.slug = q.slug;

insert into public.destination_seasons (destination_id, position, name, months, note, recommended)
select d.id, s.position, s.name, s.months, s.note, s.recommended
from public.destinations d,
  (values
    ('ladakh', 1, 'Spring', 'April – May', 'Quiet and cold at night; some high passes may still be closed.', false),
    ('ladakh', 2, 'Summer', 'June – September', 'Warm, dry days and every road open. Our favourite time.', true),
    ('ladakh', 3, 'Autumn', 'October', 'Clear skies, golden poplars and far fewer visitors; nights below freezing.', false),
    ('ladakh', 4, 'Winter', 'November – March', 'Very cold, with flights the only way in. For experienced winter travellers.', false),
    ('spiti', 1, 'Spring', 'April – May', 'Reached only through Kinnaur; cool days and snow on the high villages.', false),
    ('spiti', 2, 'Summer', 'June – September', 'Both roads open and the valley at its greenest. Our favourite time.', true),
    ('spiti', 3, 'Autumn', 'October', 'Crisp and clear, but Kunzum La usually closes by mid-October.', false),
    ('spiti', 4, 'Winter', 'November – March', 'Deep cold and snow; only the Kinnaur road stays open, and not always.', false)
  ) as s(slug, position, name, months, note, recommended)
where d.slug = s.slug;

insert into public.destination_places (destination_id, position, name, suggested_stay, description)
select d.id, p.position, p.name, p.suggested_stay, p.description
from public.destinations d,
  (values
    ('ladakh', 1, 'Leh', '3–4 nights', 'The old town, palace and nearby monasteries, and the place to acclimatise before going higher.'),
    ('ladakh', 2, 'Nubra Valley', '2 nights', 'Sand dunes, orchards and the Diskit monastery, over the Khardung La pass.'),
    ('ladakh', 3, 'Sham Valley', '2 nights', 'Lower, gentler villages around Alchi, with old temples and apricot orchards.'),
    ('ladakh', 4, 'Pangong Tso', '2 nights', 'A long, high lake that changes colour through the day; best once you are well acclimatised.'),
    ('spiti', 1, 'Kalpa', '2 nights', 'An apple-growing village in Kinnaur facing the Kinner Kailash range.'),
    ('spiti', 2, 'Tabo', '2 nights', 'A quiet village around one of the oldest working monasteries in the Himalaya.'),
    ('spiti', 3, 'Kaza', '3 nights', 'The valley''s small capital and the base for Key, Kibber, Langza and Komic.'),
    ('spiti', 4, 'Pin Valley', '2 nights', 'A side valley of green fields and snow peaks, home to the Spiti horse and the snow leopard.')
  ) as p(slug, position, name, suggested_stay, description)
where d.slug = p.slug;

insert into public.faqs (destination_id, position, question, answer)
select d.id, f.position, f.question, f.answer
from public.destinations d,
  (values
    ('ladakh', 1, 'Will the altitude affect me?', 'Most people feel it a little on arrival in Leh. Resting for the first two days and climbing gradually make the biggest difference; check with your doctor before travelling.'),
    ('ladakh', 2, 'Do I need permits for Ladakh?', 'Yes, for Nubra, Pangong and some other areas. We arrange them for you before you travel.'),
    ('spiti', 1, 'How do you reach Spiti?', 'By road, either through Kinnaur from Shimla or over Kunzum La from Manali. We go in through Kinnaur, which climbs gradually, and leave by Manali.'),
    ('spiti', 2, 'Is Spiti suitable for older travellers or children?', 'Often, yes, if they are comfortable with long road days and simple stays. Talk to us about the altitude first.')
  ) as f(slug, position, question, answer)
where d.slug = f.slug;

insert into public.tours (
  slug, title, journey_number, short_description, summary, duration_days, pace_label, best_season,
  pacing_summary, regions, why_this_journey, pacing_points, highlights, ways_to_tailor,
  who_its_for, whats_included,
  indicative_price_amount, indicative_price_currency, indicative_price_basis, indicative_price_note,
  selling_modes, featured, hero_media_id, last_reviewed_at
) values (
  'ladakh-at-altitude', 'Ladakh, at the Pace of Altitude', 5,
  'Four nights in Leh to settle in, two in the dunes and orchards of Nubra and two in the gentle Sham Valley, with one high pass at a time.',
  array[
    'A first journey through Ladakh that puts acclimatisation first. The first two days in Leh are deliberately quiet, so the rest of the trip can be enjoyed rather than endured.',
    'From Leh, you cross Khardung La to the Nubra Valley for two nights, then finish lower down among the villages and old temples of the Sham Valley, close to the airport.'
  ],
  9, 'Gentle', 'June – September', 'Leh 4N • Nubra 2N • Sham Valley 2N',
  array['Leh', 'Nubra Valley', 'Sham Valley'],
  'Many Ladakh itineraries cross a high pass on the second day and visit Nubra and Pangong in quick succession. That is how most altitude sickness happens. We give you two full days to acclimatise, cross one pass at a time and end lower, so you leave rested.',
  array['2 rest days on arrival', 'No one-night stops', 'One high pass at a time'],
  array[
    'Morning prayers at Thiksey monastery',
    'An unhurried walk through Leh''s old town',
    'Over Khardung La to the dunes and orchards of Nubra',
    'The thousand-year-old temples of Alchi',
    'An evening with a family in a Sham Valley village'
  ],
  array[
    'Add two nights at Pangong Tso once acclimatised',
    'Stay in village homestays instead of hotels',
    'Add a gentle day hike between villages',
    'Travel with children: shorter road days'
  ],
  'Travellers who want to see Ladakh properly and are happy to let the altitude set the pace.',
  array['Airport transfers and a private car with driver', 'Inner line permits', 'Guided monastery visits', 'Eight nights in three stays'],
  145000.00, 'INR', 'per person, twin sharing',
  'Excludes flights to Leh. The final price depends on dates, hotels and group size.',
  '{FIT}', false,
  (select id from public.media_assets where external_url = '/mock/journeys/mountains.svg'),
  current_date
), (
  'spiti-the-long-way-in', 'Spiti, the Long Way In', 6,
  'Up through the orchards of Kinnaur, a little higher each stay, to three nights in Kaza among the valley''s highest villages, then out over Kunzum La to Manali.',
  array[
    'A journey into Spiti that climbs gradually. Instead of driving straight up, you rise through Kinnaur over several days, with two nights in each place.',
    'Kaza gets three nights, so there is time for Key monastery, the high villages of Kibber, Langza and Komic, and a free afternoon. You leave over Kunzum La, past the Chandratal valley, to Manali.'
  ],
  12, 'Gentle', 'June – September', 'Shimla 2N • Kalpa 2N • Tabo 2N • Kaza 3N • Manali 2N',
  array['Shimla', 'Kinnaur', 'Spiti', 'Manali'],
  'Spiti loops often go in from Manali over a 4,590-metre pass on the first day, or rush through Kinnaur with a night in each place. Our route climbs slowly, never stays just one night, and leaves time to walk in the villages rather than just photograph them.',
  array['Gradual climb through Kinnaur', 'No one-night stops', 'Three nights in Kaza'],
  array[
    'Apple orchards and the Kinner Kailash range from Kalpa',
    'The thousand-year-old murals of Tabo monastery',
    'Key monastery and the high village of Kibber',
    'Fossils and wide views at Langza and Komic',
    'Crossing Kunzum La on the way out to Manali'
  ],
  array[
    'Add two nights in the Pin Valley',
    'Stay a night by Chandratal lake in summer',
    'Swap Shimla for Sarahan or Sangla',
    'Village homestays in Spiti instead of guesthouses'
  ],
  'Travellers who are comfortable with long road days and simple stays, and want to see Spiti without rushing the altitude.',
  array['Private car with an experienced mountain driver', 'Permits where needed', 'Guided monastery visits', 'Eleven nights in five stays'],
  135000.00, 'INR', 'per person, twin sharing',
  'Excludes travel to Chandigarh and from Manali. The final price depends on dates, stays and group size.',
  '{FIT}', false,
  (select id from public.media_assets where external_url = '/mock/journeys/mountains.svg'),
  current_date
);

insert into public.tour_destinations (tour_id, destination_id, is_primary)
select t.id, d.id, true
from public.tours t join public.destinations d on d.slug = case t.slug
  when 'ladakh-at-altitude' then 'ladakh'
  when 'spiti-the-long-way-in' then 'spiti'
end
where t.slug in ('ladakh-at-altitude', 'spiti-the-long-way-in');

insert into public.tour_route_stops (tour_id, position, place, nights, note)
select t.id, r.position, r.place, r.nights, r.note
from public.tours t,
  (values
    ('ladakh-at-altitude', 1, 'Leh', 4, 'Rest, the old town and nearby monasteries'),
    ('ladakh-at-altitude', 2, 'Nubra Valley', 2, 'Over Khardung La to dunes and orchards'),
    ('ladakh-at-altitude', 3, 'Sham Valley', 2, 'Lower villages and the temples of Alchi'),
    ('spiti-the-long-way-in', 1, 'Shimla', 2, 'An easy start in the hills'),
    ('spiti-the-long-way-in', 2, 'Kalpa', 2, 'Orchards and the Kinner Kailash range'),
    ('spiti-the-long-way-in', 3, 'Tabo', 2, 'An ancient monastery and a quiet village'),
    ('spiti-the-long-way-in', 4, 'Kaza', 3, 'Key, Kibber and the high villages'),
    ('spiti-the-long-way-in', 5, 'Manali', 2, 'Back down to pine forests and rest')
  ) as r(slug, position, place, nights, note)
where t.slug = r.slug;

insert into public.itinerary_days (tour_id, day_number, title, location, description)
select t.id, d.day_number, d.title, d.location, d.description
from public.tours t,
  (values
    ('ladakh-at-altitude', 1, 'Arrive in Leh and rest', 'Leh', 'Private transfer from the airport. The rest of the day is for resting; the altitude is 3,500 metres.'),
    ('ladakh-at-altitude', 2, 'An easy day in Leh', 'Leh', 'A short, gentle walk in the old town in the late afternoon, if you feel ready. Otherwise, more rest.'),
    ('ladakh-at-altitude', 3, 'Monasteries of the Indus', 'Leh', 'Early-morning prayers at Thiksey, then Shey palace on the way back. Afternoon free.'),
    ('ladakh-at-altitude', 4, 'Your day in Leh', 'Leh', 'An unplanned day: Hemis monastery, a café in the old town, or simply rest before going higher.'),
    ('ladakh-at-altitude', 5, 'Over Khardung La', 'Nubra Valley', 'Over the pass with only a short stop at the top, then down into the Nubra Valley.'),
    ('ladakh-at-altitude', 6, 'Nubra at an easy pace', 'Nubra Valley', 'Diskit monastery in the morning, the dunes at Hunder in the late light.'),
    ('ladakh-at-altitude', 7, 'To the Sham Valley', 'Sham Valley', 'Back over Khardung La, with lunch in Leh, then on to a quiet village stay near Alchi.'),
    ('ladakh-at-altitude', 8, 'Alchi and the villages', 'Sham Valley', 'The painted temples of Alchi, then a slow afternoon in the orchards and an evening with a local family.'),
    ('ladakh-at-altitude', 9, 'Depart', 'Leh', 'A short drive to Leh airport for your flight home.'),
    ('spiti-the-long-way-in', 1, 'Up to Shimla', 'Shimla', 'Met at Chandigarh and driven up to Shimla. An easy evening on the Mall.'),
    ('spiti-the-long-way-in', 2, 'A slow day in Shimla', 'Shimla', 'A walk through the old town and the ridge, or a quiet day at the hotel.'),
    ('spiti-the-long-way-in', 3, 'Into Kinnaur', 'Kalpa', 'A long but beautiful drive along the Sutlej to Kalpa, with lunch on the way.'),
    ('spiti-the-long-way-in', 4, 'Kalpa and Roghi', 'Kalpa', 'A walk to the village of Roghi, with views of the Kinner Kailash range. Afternoon free.'),
    ('spiti-the-long-way-in', 5, 'Through Nako to Tabo', 'Tabo', 'Past Nako lake and into Spiti, arriving in Tabo in the afternoon.'),
    ('spiti-the-long-way-in', 6, 'Tabo monastery', 'Tabo', 'The thousand-year-old murals of Tabo with a guide, and the old meditation caves above the village.'),
    ('spiti-the-long-way-in', 7, 'Dhankar and on to Kaza', 'Kaza', 'A stop at the cliff-top monastery of Dhankar, then a short drive to Kaza.'),
    ('spiti-the-long-way-in', 8, 'Key and Kibber', 'Kaza', 'Key monastery in the morning, then the village of Kibber. Afternoon free.'),
    ('spiti-the-long-way-in', 9, 'The high villages', 'Kaza', 'Langza, Hikkim and Komic, among the highest villages in the world, at an easy pace.'),
    ('spiti-the-long-way-in', 10, 'Over Kunzum La', 'Manali', 'An early start over Kunzum La and down the Lahaul valley to Manali. A long, memorable day.'),
    ('spiti-the-long-way-in', 11, 'Your day in Manali', 'Manali', 'An unplanned day among the pine forests and old Manali''s cafés.'),
    ('spiti-the-long-way-in', 12, 'Depart', 'Manali', 'A drive to Bhuntar airport or onward by road.')
  ) as d(slug, day_number, title, location, description)
where t.slug = d.slug;

insert into public.tour_notes (tour_id, position, label, body)
select t.id, n.position, n.label, n.body
from public.tours t,
  (values
    ('ladakh-at-altitude', 1, 'Best time to go', 'June to September, when the passes are open and days are warm.'),
    ('ladakh-at-altitude', 2, 'Altitude', 'Leh is at 3,500 metres and Khardung La at over 5,300. Check with your doctor before travelling.'),
    ('ladakh-at-altitude', 3, 'Permits', 'Permits are needed for the Nubra Valley; we arrange them for you.'),
    ('ladakh-at-altitude', 4, 'Getting around', 'A private car with an experienced local driver throughout.'),
    ('spiti-the-long-way-in', 1, 'Best time to go', 'June to September, when the road over Kunzum La is open.'),
    ('spiti-the-long-way-in', 2, 'Altitude', 'Kaza is at about 3,650 metres and the high villages above 4,000. Check with your doctor before travelling.'),
    ('spiti-the-long-way-in', 3, 'Roads', 'Several long mountain drives on narrow roads; weather can change plans.'),
    ('spiti-the-long-way-in', 4, 'Permits', 'Foreign nationals need a permit for part of the Kinnaur route; we arrange it for you.')
  ) as n(slug, position, label, body)
where t.slug = n.slug;

insert into public.faqs (tour_id, position, question, answer)
select t.id, f.position, f.question, f.answer
from public.tours t,
  (values
    ('ladakh-at-altitude', 1, 'Why not include Pangong Tso?', 'It is a long, high drive from Leh. You can add two nights there once you are acclimatised, rather than rushing there and back in a day.'),
    ('ladakh-at-altitude', 2, 'Can the journey be tailored?', 'Yes. Start with this route, then adjust the stays, pace and experiences to suit you.'),
    ('spiti-the-long-way-in', 1, 'Why go in through Kinnaur?', 'It climbs gradually over several days, which is much easier on the body than crossing a 4,590-metre pass on the first day.'),
    ('spiti-the-long-way-in', 2, 'Can the journey be tailored?', 'Yes. Start with this route, then adjust the stays, pace and experiences to suit you.')
  ) as f(slug, position, question, answer)
where t.slug = f.slug;

-- ── What's not included (added 26 October 2026). MOCK copy, matched to each price note. ──────
update public.tours set whats_excluded = array[
  'International flights', 'Visa fees, if needed', 'Travel insurance',
  'Meals not mentioned in the itinerary', 'Personal expenses and tips'
] where slug = 'japan-unhurried';
update public.tours set whats_excluded = array[
  'International flights', 'Vietnam e-visa fees', 'Travel insurance',
  'Meals not mentioned in the itinerary', 'Personal expenses and tips'
] where slug = 'vietnam-north-to-centre';
update public.tours set whats_excluded = array[
  'Flights to and from Leh', 'Travel insurance', 'Meals not mentioned in the itinerary',
  'Personal expenses and tips'
] where slug = 'ladakh-at-altitude';
update public.tours set whats_excluded = array[
  'Travel to Chandigarh and from Manali', 'Travel insurance',
  'Meals not mentioned in the itinerary', 'Personal expenses and tips'
] where slug = 'spiti-the-long-way-in';

-- ── Visa rules and Must know (added 26 October 2026). SAMPLE copy for Indian passport holders:
-- check every visa detail against the official source and set "Last checked" in the admin before
-- publishing. visa_checked_at is left empty on purpose. ──────────────────────────────────────
update public.destinations set
  visa_requirement = 'e_visa',
  visa_how_to_apply = 'Indian passport holders living in India can apply online for a Japan eVISA for a short tourist stay. You will need your passport, a recent photo, your itinerary and proof of funds.',
  visa_processing_time = 'Usually about a week; apply at least a month before you travel',
  visa_cost = 'A small fee, paid in rupees; see the official site for the current amount',
  visa_official_url = 'https://www.mofa.go.jp/j_info/visit/visa/index.html'
where slug = 'japan';
update public.destinations set
  visa_requirement = 'e_visa',
  visa_how_to_apply = 'Apply online for a Vietnam e-visa before you travel and print the approval to show on arrival.',
  visa_processing_time = 'Usually a few working days',
  visa_cost = 'See the official site for the current fee',
  visa_official_url = 'https://evisa.gov.vn/'
where slug = 'vietnam';
update public.destinations set
  visa_requirement = 'not_required',
  visa_how_to_apply = 'No visa is needed for Indian citizens. A permit is needed for the Nubra Valley, Pangong and some other areas; we arrange it for you before you travel.'
where slug = 'ladakh';
update public.destinations set
  visa_requirement = 'not_required',
  visa_how_to_apply = 'No visa or permit is needed for Indian citizens. Travellers on other passports need a permit for part of the Kinnaur route, which we arrange.'
where slug = 'spiti';

insert into public.destination_must_know (destination_id, position, topic, body)
select d.id, m.position, m.topic::public.must_know_topic, m.body
from public.destinations d,
  (values
    ('japan', 1, 'culture', 'Shoes come off indoors in homes, ryokan and some temples and restaurants.'),
    ('japan', 2, 'culture', 'Tipping is not expected and can cause confusion; good service is part of the price.'),
    ('japan', 3, 'money', 'A simple lunch costs around ¥1,000–1,500; dinner at a mid-range restaurant around ¥3,000–5,000.'),
    ('japan', 4, 'money', 'Cards work widely in cities, but carry some cash for small shops, temples and the countryside.'),
    ('japan', 5, 'food', 'Vegetarian food is limited outside the big cities; we can plan vegetarian-friendly places to eat.'),
    ('japan', 6, 'getting_around', 'Trains are punctual and quiet: queue on the platform and keep phone calls for later.'),
    ('japan', 7, 'connectivity', 'An eSIM or pocket Wi-Fi is the easiest way to stay connected.'),
    ('vietnam', 1, 'culture', 'Cover shoulders and knees when visiting temples and pagodas.'),
    ('vietnam', 2, 'money', 'A street-food meal costs around 30,000–60,000 dong; carry cash outside the cities.'),
    ('vietnam', 3, 'food', 'Vegetarian dishes (look for “chay”) are easy to find in Hanoi and Hoi An.'),
    ('vietnam', 4, 'health', 'Drink bottled or filtered water.'),
    ('ladakh', 1, 'health', 'Rest for the first two days in Leh to acclimatise, and avoid alcohol at first.'),
    ('ladakh', 2, 'culture', 'Walk clockwise around monasteries, stupas and prayer wheels.'),
    ('ladakh', 3, 'money', 'Carry cash: there are few ATMs outside Leh.'),
    ('ladakh', 4, 'connectivity', 'Prepaid SIMs from other states usually do not work in Ladakh; a postpaid connection does.'),
    ('spiti', 1, 'health', 'Kaza is around 3,650 metres: take the first days slowly and drink plenty of water.'),
    ('spiti', 2, 'money', 'ATMs are few and often empty; carry enough cash for the trip.'),
    ('spiti', 3, 'culture', 'Ask before photographing people, monks or monastery interiors.'),
    ('spiti', 4, 'connectivity', 'Mobile signal is patchy outside Kaza; expect to be offline on some days.')
  ) as m(slug, position, topic, body)
where d.slug = m.slug;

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
