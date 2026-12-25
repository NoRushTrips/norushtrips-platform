"use client";

import Link from "next/link";
import { useActionState, type ReactNode } from "react";
import type { AdminTourRecord, Option } from "@norush/database";
import { TOUR_TYPES } from "@norush/domain";
import { Button } from "@norush/ui";
import {
  CheckboxField,
  FormSection,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/form/fields";
import {
  FormTabExtra,
  FormTabList,
  FormTabPanel,
  FormTabs,
  type FormTab,
} from "@/components/form/FormTabs";
import { RowsEditor } from "@/components/form/RowsEditor";
import { useSubmitWithoutReset } from "@/components/form/useSubmitWithoutReset";
import { useUnsavedChanges } from "@/components/form/useUnsavedChanges";
import { MediaPicker } from "@/components/form/MediaPicker";
import type { FormState } from "@/lib/forms";
import type { MediaLibrary } from "@/lib/media-library";
import { saveTourAction } from "../actions";

type TourOptions = {
  destinations: Option[];
  library: MediaLibrary;
  experiences: Option[];
  accommodations: Option[];
};

export function TourForm({
  tour,
  options: { destinations, library, experiences, accommodations },
  departures,
}: {
  tour: AdminTourRecord;
  options: TourOptions;
  /** Departures list (fixed-departure tours): shown on the price tab, outside the form. */
  departures?: ReactNode;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    saveTourAction.bind(null, tour.id),
    {},
  );
  const onSubmit = useSubmitWithoutReset(action);
  const { dirty, formRef } = useUnsavedChanges(state);
  const e = state.errors ?? {};
  // The places to stay by name ("Leh: Grand Dragon" → "Grand Dragon"), suggested for each day.
  const stayNames = accommodations.map((a) => ({
    id: a.id,
    label: a.label.replace(/^[^:]*:\s*/, ""),
  }));
  const tabs: FormTab[] = [
    {
      id: "basics",
      label: "Basics",
      fields: [
        "title",
        "slug",
        "journeyNumber",
        "durationDays",
        "paceLabel",
        "bestSeason",
        "shortDescription",
        "pacingSummary",
        "sellingModes",
        "tourTypes",
      ],
    },
    { id: "page", label: "Journey page" },
    { id: "itinerary", label: "Itinerary", fields: ["route", "itinerary"] },
    { id: "experiences", label: "Experiences & stays", fields: ["experiences", "stays"] },
    {
      id: "price",
      label: departures ? "Price & departures" : "Price",
      fields: ["priceAmount", "priceCurrency"],
    },
    { id: "notes", label: "Good to know", fields: ["notes", "faqs"] },
    { id: "seo", label: "SEO & review", fields: ["lastReviewedAt"] },
  ];

  return (
    <FormTabs tabs={tabs} errors={e}>
      <div className="flex flex-col gap-6 pb-24">
        <FormTabList label="Tour sections" />
        <form ref={formRef} onSubmit={onSubmit} className="flex flex-col gap-6">
          <FormTabPanel id="basics">
            <FormSection
              title="Basics"
              description="Shown on journey cards and at the top of the journey page."
            >
              <TextField
                label="Title"
                name="title"
                defaultValue={tour.title}
                error={e.title}
                required
              />
              <div className="grid gap-5 md:grid-cols-2">
                <TextField
                  label="Slug"
                  name="slug"
                  defaultValue={tour.slug}
                  hint="The web address: /journeys/your-slug. Changing it after publishing breaks old links."
                  error={e.slug}
                  required
                />
                <TextField
                  label="Journey number"
                  name="journeyNumber"
                  inputMode="numeric"
                  defaultValue={tour.journeyNumber}
                  error={e.journeyNumber}
                  required
                />
              </div>
              <div className="grid gap-5 md:grid-cols-3">
                <TextField
                  label="Duration (days)"
                  name="durationDays"
                  inputMode="numeric"
                  defaultValue={tour.durationDays}
                  error={e.durationDays}
                  required
                />
                <TextField
                  label="Pace"
                  name="paceLabel"
                  defaultValue={tour.paceLabel}
                  error={e.paceLabel}
                  required
                />
                <TextField
                  label="Best season"
                  name="bestSeason"
                  defaultValue={tour.bestSeason}
                  error={e.bestSeason}
                  required
                />
              </div>
              <TextAreaField
                label="Short description"
                name="shortDescription"
                rows={3}
                defaultValue={tour.shortDescription}
                error={e.shortDescription}
                required
              />
              <TextField
                label="Pacing summary"
                name="pacingSummary"
                defaultValue={tour.pacingSummary}
                hint="e.g. Tokyo 4N • Hakone 2N • Kyoto 3N"
                error={e.pacingSummary}
                required
              />
              <div className="grid gap-5 md:grid-cols-2">
                <SelectField
                  label="Primary destination"
                  name="primaryDestinationId"
                  options={destinations}
                  emptyLabel="— None —"
                  defaultValue={tour.primaryDestinationId ?? ""}
                />
                <TextField
                  label="Regions"
                  name="regions"
                  defaultValue={tour.regions.join(", ")}
                  hint="Comma-separated, in route order."
                />
              </div>
              <div className="grid gap-5 md:grid-cols-2">
                <MediaPicker
                  label="Hero image"
                  name="heroMediaId"
                  kind="image"
                  library={library}
                  defaultValue={tour.heroMediaId ?? ""}
                />
                <MediaPicker
                  label="Hero video"
                  name="heroVideoId"
                  kind="video"
                  library={library}
                  defaultValue={tour.heroVideoId ?? ""}
                  hint="Optional. Plays over the hero image, which stays as its poster."
                />
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-small font-medium">Selling modes</span>
                <div className="flex flex-wrap gap-5">
                  <CheckboxField
                    label="Private journey (FIT, any dates)"
                    name="sellingModes"
                    value="FIT"
                    defaultChecked={tour.sellingModes.includes("FIT")}
                  />
                  <CheckboxField
                    label="Group departure (fixed dates)"
                    name="sellingModes"
                    value="FIXED_DEPARTURE"
                    defaultChecked={tour.sellingModes.includes("FIXED_DEPARTURE")}
                  />
                </div>
                {e.sellingModes && (
                  <p className="text-small text-terracotta-deep">{e.sellingModes}</p>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-small font-medium">Type of journey</span>
                <div className="flex flex-wrap gap-x-5 gap-y-3">
                  {TOUR_TYPES.map(([value, label]) => (
                    <CheckboxField
                      key={value}
                      label={label}
                      name="tourTypes"
                      value={value}
                      defaultChecked={tour.tourTypes.includes(value)}
                    />
                  ))}
                </div>
                <p className="text-small text-dusk">
                  For the Journeys page filter. Tick all that fit.
                </p>
                {e.tourTypes && <p className="text-small text-terracotta-deep">{e.tourTypes}</p>}
              </div>
              <CheckboxField
                label="Featured on the homepage"
                name="featured"
                defaultChecked={tour.featured}
              />
            </FormSection>
          </FormTabPanel>
          <FormTabPanel id="page">
            <FormSection title="Journey content">
              <TextAreaField
                label="Overview"
                name="summary"
                rows={6}
                defaultValue={tour.summary.join("\n\n")}
                hint="Separate paragraphs with a blank line."
              />
              <TextAreaField
                label="Why this journey"
                name="whyThisJourney"
                rows={4}
                defaultValue={tour.whyThisJourney ?? ""}
              />
              <TextAreaField
                label="Pacing points"
                name="pacingPoints"
                rows={3}
                defaultValue={tour.pacingPoints.join("\n")}
                hint="One per line, e.g. 3 bases."
              />
              <TextAreaField
                label="Highlights"
                name="highlights"
                rows={5}
                defaultValue={tour.highlights.join("\n")}
                hint="One per line."
              />
              <TextAreaField
                label="Ways to make it yours"
                name="waysToTailor"
                rows={4}
                defaultValue={tour.waysToTailor.join("\n")}
                hint="One per line."
              />
              <TextAreaField
                label="Who it’s for"
                name="whoItsFor"
                rows={2}
                defaultValue={tour.whoItsFor ?? ""}
                hint="One sentence. Helps search and AI answers."
              />
              <div className="grid gap-5 md:grid-cols-2">
                <TextAreaField
                  label="What’s included"
                  name="whatsIncluded"
                  rows={5}
                  defaultValue={tour.whatsIncluded.join("\n")}
                  hint="One per line."
                />
                <TextAreaField
                  label="What’s not included"
                  name="whatsExcluded"
                  rows={5}
                  defaultValue={tour.whatsExcluded.join("\n")}
                  hint="One per line, e.g. International flights."
                />
              </div>
            </FormSection>
          </FormTabPanel>
          <FormTabPanel id="itinerary">
            <FormSection title="Route" description="The bases, in order.">
              <RowsEditor
                name="route"
                addLabel="Add stop"
                errors={e}
                columns={[
                  { key: "place", label: "Place", span: 4 },
                  { key: "nights", label: "Nights", kind: "number", span: 2 },
                  { key: "note", label: "Note", span: 6 },
                ]}
                initialRows={tour.route.map((r) => ({
                  place: r.place,
                  nights: String(r.nights),
                  note: r.note ?? "",
                }))}
              />
            </FormSection>
            <FormSection title="Day by day">
              <RowsEditor
                name="itinerary"
                addLabel="Add day"
                errors={e}
                columns={[
                  { key: "day_number", label: "Day", kind: "number", span: 2 },
                  { key: "title", label: "Title", span: 6, placeholder: "e.g. Arrival in Leh" },
                  { key: "location", label: "Location", span: 4, placeholder: "e.g. Leh" },
                  {
                    key: "subtitle",
                    label: "Subtitle (optional)",
                    span: 12,
                    placeholder: "e.g. First breath of the Himalayas",
                  },
                  { key: "description", label: "Description", kind: "textarea", span: 12 },
                  {
                    key: "media_id",
                    label: "Photo (optional)",
                    kind: "image",
                    library,
                    span: 12,
                  },
                  { key: "distance", label: "Distance", span: 3, placeholder: "e.g. 120 km" },
                  {
                    key: "travel_time",
                    label: "Travel time",
                    span: 3,
                    placeholder: "e.g. 4–5 hrs",
                  },
                  {
                    key: "altitude_m",
                    label: "Altitude (metres)",
                    span: 3,
                    placeholder: "e.g. 3500",
                    hint: "The website also shows feet.",
                  },
                  {
                    key: "stay",
                    label: "Hotel / stay",
                    kind: "suggest",
                    options: stayNames,
                    span: 3,
                    placeholder: "Pick or type",
                    hint: "Pick a place to stay, or type a new name.",
                  },
                  { key: "meal_b", label: "Breakfast", kind: "checkbox", span: 2 },
                  { key: "meal_l", label: "Lunch", kind: "checkbox", span: 2 },
                  { key: "meal_d", label: "Dinner", kind: "checkbox", span: 2 },
                ]}
                initialRows={tour.itinerary.map((d) => ({
                  day_number: String(d.dayNumber),
                  title: d.title,
                  location: d.location,
                  subtitle: d.subtitle ?? "",
                  description: d.description,
                  media_id: d.mediaId ?? "",
                  distance: d.distance ?? "",
                  travel_time: d.travelTime ?? "",
                  altitude_m: d.altitudeM === null ? "" : String(d.altitudeM),
                  stay: d.stay ?? "",
                  meal_b: d.meals.includes("B") ? "true" : "",
                  meal_l: d.meals.includes("L") ? "true" : "",
                  meal_d: d.meals.includes("D") ? "true" : "",
                }))}
                newRow={(rows) => ({
                  day_number: String(rows.length + 1),
                  title: "",
                  location: "",
                  subtitle: "",
                  description: "",
                  media_id: "",
                  distance: "",
                  travel_time: "",
                  altitude_m: "",
                  stay: "",
                  meal_b: "",
                  meal_l: "",
                  meal_d: "",
                })}
              />
            </FormSection>
          </FormTabPanel>
          <FormTabPanel id="experiences">
            <FormSection
              title="Experiences"
              description="Chosen from the shared list, in the order shown on the journey page."
            >
              <RowsEditor
                name="experiences"
                addLabel="Add experience"
                errors={e}
                columns={[
                  {
                    key: "experience_id",
                    label: "Experience",
                    kind: "select",
                    options: experiences,
                  },
                ]}
                initialRows={tour.experiences.map((id) => ({ experience_id: id }))}
              />
              <Link href="/experiences/new" className="self-start text-small text-dusk underline">
                Create a new experience
              </Link>
            </FormSection>
            <FormSection title="Stays" description="Places to stay, in route order.">
              <RowsEditor
                name="stays"
                addLabel="Add stay"
                errors={e}
                columns={[
                  {
                    key: "accommodation_id",
                    label: "Place to stay",
                    kind: "select",
                    options: accommodations,
                    span: 9,
                  },
                  { key: "nights", label: "Nights", kind: "number", span: 3 },
                ]}
                initialRows={tour.stays.map((st) => ({
                  accommodation_id: st.accommodationId,
                  nights: String(st.nights),
                }))}
              />
              <Link
                href="/accommodations/new"
                className="self-start text-small text-dusk underline"
              >
                Create a new place to stay
              </Link>
            </FormSection>
          </FormTabPanel>
          <FormTabPanel id="price">
            <FormSection
              title="Indicative price"
              description="Leave the amount empty to hide the price."
            >
              <div className="grid gap-5 md:grid-cols-3">
                <TextField
                  label="From (amount)"
                  name="priceAmount"
                  inputMode="decimal"
                  defaultValue={tour.priceAmount ?? ""}
                  hint="e.g. 345000"
                  error={e.priceAmount}
                />
                <TextField
                  label="Currency"
                  name="priceCurrency"
                  defaultValue={tour.priceCurrency ?? "INR"}
                  error={e.priceCurrency}
                />
                <TextField
                  label="Basis"
                  name="priceBasis"
                  defaultValue={tour.priceBasis ?? ""}
                  placeholder="per person, twin sharing"
                />
              </div>
              <TextAreaField
                label="Price note"
                name="priceNote"
                rows={2}
                defaultValue={tour.priceNote ?? ""}
              />
            </FormSection>
          </FormTabPanel>
          <FormTabPanel id="notes">
            <FormSection title="Good to know">
              <RowsEditor
                name="notes"
                addLabel="Add note"
                errors={e}
                columns={[
                  { key: "label", label: "Label", span: 4 },
                  { key: "body", label: "Text", span: 8 },
                ]}
                initialRows={tour.notes}
              />
            </FormSection>
            <FormSection
              title="Questions"
              description="Shown on the page and used for search and AI answers."
            >
              <RowsEditor
                name="faqs"
                addLabel="Add question"
                errors={e}
                columns={[
                  { key: "question", label: "Question", span: 12 },
                  { key: "answer", label: "Answer", kind: "textarea", span: 12 },
                ]}
                initialRows={tour.faqs}
              />
            </FormSection>
          </FormTabPanel>
          <FormTabPanel id="seo">
            <FormSection
              title="Search & AI"
              description="Optional overrides. Empty fields use the title and short description."
            >
              <TextField label="SEO title" name="seoTitle" defaultValue={tour.seoTitle ?? ""} />
              <TextAreaField
                label="SEO description"
                name="seoDescription"
                rows={2}
                defaultValue={tour.seoDescription ?? ""}
              />
              <div className="grid gap-5 md:grid-cols-2">
                <TextField
                  label="Last reviewed"
                  name="lastReviewedAt"
                  type="date"
                  defaultValue={tour.lastReviewedAt ?? ""}
                  error={e.lastReviewedAt}
                />
                <TextField
                  label="Reviewed by"
                  name="reviewedBy"
                  defaultValue={tour.reviewedBy ?? ""}
                />
              </div>
            </FormSection>
          </FormTabPanel>
          <div className="fixed inset-x-0 bottom-0 z-10 border-t border-cloud bg-white/95 px-5 py-3 backdrop-blur md:left-64">
            <div className="flex max-w-5xl items-center gap-4">
              <Button type="submit" disabled={pending}>
                {pending ? "Saving…" : "Save changes"}
              </Button>
              {dirty && !pending && <p className="text-small text-dusk">Unsaved changes</p>}
              {state.message && (
                <p
                  role="status"
                  className={state.ok ? "text-small text-dusk" : "text-small text-terracotta-deep"}
                >
                  {state.message}
                </p>
              )}
            </div>
          </div>
        </form>
        {departures && <FormTabExtra id="price">{departures}</FormTabExtra>}
      </div>
    </FormTabs>
  );
}
