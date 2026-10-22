"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AdminTourRecord, Option } from "@norush/database";
import { Button } from "@norush/ui";
import {
  CheckboxField,
  FormSection,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/form/fields";
import { RowsEditor } from "@/components/form/RowsEditor";
import { useSubmitWithoutReset } from "@/components/form/useSubmitWithoutReset";
import type { FormState } from "@/lib/forms";
import { saveTourAction } from "../actions";

type TourOptions = {
  destinations: Option[];
  media: Option[];
  videos: Option[];
  experiences: Option[];
  accommodations: Option[];
};

export function TourForm({
  tour,
  options: { destinations, media, videos, experiences, accommodations },
}: {
  tour: AdminTourRecord;
  options: TourOptions;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    saveTourAction.bind(null, tour.id),
    {},
  );
  const onSubmit = useSubmitWithoutReset(action);
  const e = state.errors ?? {};

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6 pb-24">
      <FormSection
        title="Basics"
        description="Shown on journey cards and at the top of the journey page."
      >
        <TextField label="Title" name="title" defaultValue={tour.title} error={e.title} required />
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
          <SelectField
            label="Hero image"
            name="heroMediaId"
            options={media}
            emptyLabel="— None —"
            defaultValue={tour.heroMediaId ?? ""}
          />
          <SelectField
            label="Hero video"
            name="heroVideoId"
            options={videos}
            emptyLabel="— None —"
            defaultValue={tour.heroVideoId ?? ""}
            hint="Optional. Plays over the hero image, which stays as its poster."
          />
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-small font-medium">Selling modes</span>
          <div className="flex flex-wrap gap-5">
            <CheckboxField
              label="FIT (private, tailored)"
              name="sellingModes"
              value="FIT"
              defaultChecked={tour.sellingModes.includes("FIT")}
            />
            <CheckboxField
              label="Fixed departure"
              name="sellingModes"
              value="FIXED_DEPARTURE"
              defaultChecked={tour.sellingModes.includes("FIXED_DEPARTURE")}
            />
          </div>
          {e.sellingModes && <p className="text-small text-terracotta-deep">{e.sellingModes}</p>}
        </div>
        <CheckboxField
          label="Featured on the homepage"
          name="featured"
          defaultChecked={tour.featured}
        />
      </FormSection>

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
        <div className="grid gap-5 md:grid-cols-2">
          <TextAreaField
            label="Who it’s for"
            name="whoItsFor"
            rows={3}
            defaultValue={tour.whoItsFor ?? ""}
            hint="One sentence. Helps search and AI answers."
          />
          <TextAreaField
            label="What’s included"
            name="whatsIncluded"
            rows={3}
            defaultValue={tour.whatsIncluded.join("\n")}
            hint="One per line."
          />
        </div>
      </FormSection>

      <FormSection title="Indicative price" description="Leave the amount empty to hide the price.">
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
            { key: "title", label: "Title", span: 6 },
            { key: "location", label: "Location", span: 4 },
            { key: "description", label: "Description", kind: "textarea", span: 12 },
          ]}
          initialRows={tour.itinerary.map((d) => ({
            day_number: String(d.dayNumber),
            title: d.title,
            location: d.location,
            description: d.description,
          }))}
          newRow={(rows) => ({
            day_number: String(rows.length + 1),
            title: "",
            location: "",
            description: "",
          })}
        />
      </FormSection>

      <FormSection
        title="Experiences"
        description="Chosen from the shared list, in the order shown on the journey page."
      >
        <RowsEditor
          name="experiences"
          addLabel="Add experience"
          errors={e}
          columns={[
            { key: "experience_id", label: "Experience", kind: "select", options: experiences },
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
        <Link href="/accommodations/new" className="self-start text-small text-dusk underline">
          Create a new place to stay
        </Link>
      </FormSection>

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
          <TextField label="Reviewed by" name="reviewedBy" defaultValue={tour.reviewedBy ?? ""} />
        </div>
      </FormSection>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-cloud bg-white/95 px-5 py-3 backdrop-blur md:left-64">
        <div className="flex max-w-5xl items-center gap-4">
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save changes"}
          </Button>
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
  );
}
