// Tour repository for the admin (staff sessions; RLS lets content editors see and edit all tours).
import type { MediaKind, PublishStatus, ValidTour } from "@norush/domain";
import type { NoRushClient } from "../client";
import { toRepositoryError } from "./errors";

const fail = (action: string, error: Parameters<typeof toRepositoryError>[1]) =>
  toRepositoryError(action, error, "tour");

export type AdminTourListItem = {
  id: string;
  slug: string;
  title: string;
  journeyNumber: number;
  status: PublishStatus;
  destination: string | null;
  updatedAt: string;
};

export async function listToursForAdmin(client: NoRushClient): Promise<AdminTourListItem[]> {
  const { data, error } = await client
    .from("tours")
    .select(
      "id, slug, title, journey_number, publish_status, updated_at, tour_destinations(is_primary, destinations(name))",
    )
    .order("journey_number");
  if (error) throw fail("load tours", error);
  return data.map((t) => ({
    id: t.id,
    slug: t.slug,
    title: t.title,
    journeyNumber: t.journey_number,
    status: t.publish_status,
    destination: t.tour_destinations.find((d) => d.is_primary)?.destinations?.name ?? null,
    updatedAt: t.updated_at,
  }));
}

export type AdminTourRecord = {
  id: string;
  status: PublishStatus;
  publishedAt: string | null;
  updatedAt: string;
  title: string;
  slug: string;
  journeyNumber: number;
  durationDays: number;
  paceLabel: string;
  bestSeason: string;
  shortDescription: string;
  pacingSummary: string;
  regions: string[];
  summary: string[];
  whyThisJourney: string | null;
  pacingPoints: string[];
  highlights: string[];
  waysToTailor: string[];
  whoItsFor: string | null;
  whatsIncluded: string[];
  /** Exact decimal text, e.g. "345000.00". */
  priceAmount: string | null;
  priceCurrency: string | null;
  priceBasis: string | null;
  priceNote: string | null;
  sellingModes: string[];
  featured: boolean;
  heroMediaId: string | null;
  heroVideoId: string | null;
  primaryDestinationId: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  lastReviewedAt: string | null;
  reviewedBy: string | null;
  route: { place: string; nights: number; note: string | null }[];
  itinerary: { dayNumber: number; title: string; location: string; description: string }[];
  notes: { label: string; body: string }[];
  faqs: { question: string; answer: string }[];
  /** Experience ids, in display order. */
  experiences: string[];
  stays: { accommodationId: string; nights: number }[];
};

export async function getTourForEdit(
  client: NoRushClient,
  id: string,
): Promise<AdminTourRecord | undefined> {
  const { data, error } = await client
    .from("tours")
    .select(
      `id, publish_status, published_at, updated_at, title, slug, journey_number, duration_days,
      pace_label, best_season, short_description, pacing_summary, regions, summary,
      why_this_journey, pacing_points, highlights, ways_to_tailor, who_its_for, whats_included,
      indicative_price_amount::text, indicative_price_currency, indicative_price_basis,
      indicative_price_note, selling_modes, featured, hero_media_id, hero_video_id, seo_title, seo_description,
      last_reviewed_at, reviewed_by,
      tour_destinations(destination_id, is_primary),
      tour_route_stops(position, place, nights, note),
      itinerary_days(day_number, title, location, description),
      tour_notes(position, label, body),
      faqs(position, question, answer),
      tour_experiences(position, experience_id),
      tour_stays(position, accommodation_id, nights)`,
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw fail("load the tour", error);
  if (!data) return undefined;

  const t = data as unknown as {
    id: string;
    publish_status: PublishStatus;
    published_at: string | null;
    updated_at: string;
    title: string;
    slug: string;
    journey_number: number;
    duration_days: number;
    pace_label: string;
    best_season: string;
    short_description: string;
    pacing_summary: string;
    regions: string[];
    summary: string[];
    why_this_journey: string | null;
    pacing_points: string[];
    highlights: string[];
    ways_to_tailor: string[];
    who_its_for: string | null;
    whats_included: string[];
    indicative_price_amount: string | null;
    indicative_price_currency: string | null;
    indicative_price_basis: string | null;
    indicative_price_note: string | null;
    selling_modes: string[];
    featured: boolean;
    hero_media_id: string | null;
    hero_video_id: string | null;
    seo_title: string | null;
    seo_description: string | null;
    last_reviewed_at: string | null;
    reviewed_by: string | null;
    tour_destinations: { destination_id: string; is_primary: boolean }[];
    tour_route_stops: { position: number; place: string; nights: number; note: string | null }[];
    itinerary_days: { day_number: number; title: string; location: string; description: string }[];
    tour_notes: { position: number; label: string; body: string }[];
    faqs: { position: number; question: string; answer: string }[];
    tour_experiences: { position: number; experience_id: string }[];
    tour_stays: { position: number; accommodation_id: string; nights: number }[];
  };
  const byPosition = <T extends { position: number }>(xs: T[]) =>
    [...xs].sort((a, b) => a.position - b.position);

  return {
    id: t.id,
    status: t.publish_status,
    publishedAt: t.published_at,
    updatedAt: t.updated_at,
    title: t.title,
    slug: t.slug,
    journeyNumber: t.journey_number,
    durationDays: t.duration_days,
    paceLabel: t.pace_label,
    bestSeason: t.best_season,
    shortDescription: t.short_description,
    pacingSummary: t.pacing_summary,
    regions: t.regions,
    summary: t.summary,
    whyThisJourney: t.why_this_journey,
    pacingPoints: t.pacing_points,
    highlights: t.highlights,
    waysToTailor: t.ways_to_tailor,
    whoItsFor: t.who_its_for,
    whatsIncluded: t.whats_included,
    priceAmount: t.indicative_price_amount,
    priceCurrency: t.indicative_price_currency,
    priceBasis: t.indicative_price_basis,
    priceNote: t.indicative_price_note,
    sellingModes: t.selling_modes,
    featured: t.featured,
    heroMediaId: t.hero_media_id,
    heroVideoId: t.hero_video_id,
    primaryDestinationId: t.tour_destinations.find((d) => d.is_primary)?.destination_id ?? null,
    seoTitle: t.seo_title,
    seoDescription: t.seo_description,
    lastReviewedAt: t.last_reviewed_at,
    reviewedBy: t.reviewed_by,
    route: byPosition(t.tour_route_stops).map(({ place, nights, note }) => ({
      place,
      nights,
      note,
    })),
    itinerary: [...t.itinerary_days]
      .sort((a, b) => a.day_number - b.day_number)
      .map((d) => ({
        dayNumber: d.day_number,
        title: d.title,
        location: d.location,
        description: d.description,
      })),
    notes: byPosition(t.tour_notes).map(({ label, body }) => ({ label, body })),
    faqs: byPosition(t.faqs).map(({ question, answer }) => ({ question, answer })),
    experiences: byPosition(t.tour_experiences).map((e) => e.experience_id),
    stays: byPosition(t.tour_stays).map((st) => ({
      accommodationId: st.accommodation_id,
      nights: st.nights,
    })),
  };
}

export type NewTourDraft = {
  title: string;
  slug: string;
  journeyNumber: number;
  durationDays: number;
  paceLabel: string;
  bestSeason: string;
  shortDescription: string;
  pacingSummary: string;
};

/** Creates a draft tour and returns its id. */
export async function createTourDraft(client: NoRushClient, draft: NewTourDraft): Promise<string> {
  const { data, error } = await client
    .from("tours")
    .insert({
      title: draft.title,
      slug: draft.slug,
      journey_number: draft.journeyNumber,
      duration_days: draft.durationDays,
      pace_label: draft.paceLabel,
      best_season: draft.bestSeason,
      short_description: draft.shortDescription,
      pacing_summary: draft.pacingSummary,
      publish_status: "draft",
    })
    .select("id")
    .single();
  if (error) throw fail("create the tour", error);
  return data.id;
}

/** Saves a validated tour and its children in one transaction (save_tour, ADR-008). */
export async function saveTour(client: NoRushClient, id: string, tour: ValidTour): Promise<void> {
  const { error } = await client.rpc("save_tour", {
    p_id: id,
    p_tour: {
      title: tour.title,
      slug: tour.slug,
      journey_number: tour.journeyNumber,
      short_description: tour.shortDescription,
      summary: tour.summary,
      duration_days: tour.durationDays,
      pace_label: tour.paceLabel,
      best_season: tour.bestSeason,
      pacing_summary: tour.pacingSummary,
      regions: tour.regions,
      why_this_journey: tour.whyThisJourney ?? "",
      pacing_points: tour.pacingPoints,
      highlights: tour.highlights,
      ways_to_tailor: tour.waysToTailor,
      who_its_for: tour.whoItsFor ?? "",
      whats_included: tour.whatsIncluded,
      // Sent as text so the database casts it straight to numeric (ADR-010).
      indicative_price_amount: tour.price?.amount ?? "",
      indicative_price_currency: tour.price?.currency ?? "",
      indicative_price_basis: tour.price?.basis ?? "",
      indicative_price_note: tour.price?.note ?? "",
      selling_modes: tour.sellingModes,
      featured: tour.featured,
      hero_media_id: tour.heroMediaId ?? "",
      hero_video_id: tour.heroVideoId ?? "",
      seo_title: tour.seoTitle ?? "",
      seo_description: tour.seoDescription ?? "",
      last_reviewed_at: tour.lastReviewedAt ?? "",
      reviewed_by: tour.reviewedBy ?? "",
    },
    p_route: tour.route.map((r) => ({ place: r.place, nights: r.nights, note: r.note ?? "" })),
    p_itinerary: tour.itinerary.map((d) => ({
      day_number: d.dayNumber,
      title: d.title,
      location: d.location,
      description: d.description,
    })),
    p_notes: tour.notes,
    p_faqs: tour.faqs,
    p_primary_destination_id: tour.primaryDestinationId ?? undefined,
    p_experiences: tour.experiences.map((id) => ({ experience_id: id })),
    p_stays: tour.stays.map((st) => ({ accommodation_id: st.accommodationId, nights: st.nights })),
  });
  if (error) throw fail("save the tour", error);
}

export async function setTourStatus(
  client: NoRushClient,
  id: string,
  status: PublishStatus,
): Promise<void> {
  const { error } = await client.from("tours").update({ publish_status: status }).eq("id", id);
  if (error) throw fail("change the status", error);
}

export async function nextJourneyNumber(client: NoRushClient): Promise<number> {
  const { data, error } = await client
    .from("tours")
    .select("journey_number")
    .order("journey_number", { ascending: false })
    .limit(1);
  if (error) throw fail("find the next journey number", error);
  return (data[0]?.journey_number ?? 0) + 1;
}

export type Option = { id: string; label: string };

export async function listDestinationOptions(client: NoRushClient): Promise<Option[]> {
  const { data, error } = await client.from("destinations").select("id, name").order("name");
  if (error) throw fail("load destinations", error);
  return data.map((d) => ({ id: d.id, label: d.name }));
}

/** Images (the default) or videos from the library, newest first. */
export async function listMediaOptions(
  client: NoRushClient,
  kind: MediaKind = "image",
): Promise<Option[]> {
  const { data, error } = await client
    .from("media_assets")
    .select("id, alt_text, storage_path, external_url")
    .eq("kind", kind)
    .order("created_at", { ascending: false });
  if (error) throw fail("load media", error);
  return data.map((m) => ({
    id: m.id,
    label: m.storage_path ? m.alt_text : `${m.alt_text} (bundled)`,
  }));
}
