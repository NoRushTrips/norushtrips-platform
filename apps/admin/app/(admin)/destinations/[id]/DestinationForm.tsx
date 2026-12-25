"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AdminDestinationRecord } from "@norush/database";
import { MAX_MUST_KNOW, MUST_KNOW_TOPICS, VISA_REQUIREMENTS } from "@norush/domain";
import { Button } from "@norush/ui";
import { FormSection, SelectField, TextAreaField, TextField } from "@/components/form/fields";
import { FormTabList, FormTabPanel, FormTabs, type FormTab } from "@/components/form/FormTabs";
import { RowsEditor } from "@/components/form/RowsEditor";
import { useSubmitWithoutReset } from "@/components/form/useSubmitWithoutReset";
import { useUnsavedChanges } from "@/components/form/useUnsavedChanges";
import { MediaPicker } from "@/components/form/MediaPicker";
import type { FormState } from "@/lib/forms";
import type { MediaLibrary } from "@/lib/media-library";
import { saveDestinationAction } from "../actions";

export function DestinationForm({
  destination: d,
  library,
}: {
  destination: AdminDestinationRecord;
  library: MediaLibrary;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    saveDestinationAction.bind(null, d.id),
    {},
  );
  const onSubmit = useSubmitWithoutReset(action);
  const { dirty, formRef } = useUnsavedChanges(state);
  const e = state.errors ?? {};
  const tabs: FormTab[] = [
    { id: "basics", label: "Basics", fields: ["name", "slug", "summary", "displayOrder"] },
    { id: "page", label: "Destination page", fields: ["intro"] },
    { id: "special", label: "What makes it special", fields: ["qualities"] },
    { id: "when", label: "When to go", fields: ["seasons"] },
    { id: "places", label: "Places & journeys", fields: ["places"] },
    {
      id: "travel",
      label: "Visa & must know",
      fields: ["visaRequirement", "visaOfficialUrl", "visaCheckedAt", "mustKnow"],
    },
    { id: "questions", label: "Questions", fields: ["faqs"] },
    { id: "seo", label: "SEO & review", fields: ["lastReviewedAt"] },
  ];

  return (
    <FormTabs tabs={tabs} errors={e}>
      <div className="flex flex-col gap-6 pb-24">
        <FormTabList label="Destination sections" />
        <form ref={formRef} onSubmit={onSubmit} className="flex flex-col gap-6">
          <FormTabPanel id="basics">
            <FormSection
              title="Basics"
              description="Shown on destination cards and at the top of the destination page."
            >
              <div className="grid gap-5 md:grid-cols-2">
                <TextField label="Name" name="name" defaultValue={d.name} error={e.name} required />
                <TextField
                  label="Slug"
                  name="slug"
                  defaultValue={d.slug}
                  hint="The web address: /destinations/your-slug. Changing it after publishing breaks old links."
                  error={e.slug}
                  required
                />
              </div>
              <TextAreaField
                label="Summary"
                name="summary"
                rows={2}
                defaultValue={d.summary}
                hint="One line for the destination card."
                error={e.summary}
                required
              />
              <div className="grid gap-5 md:grid-cols-[1fr_12rem]">
                <MediaPicker
                  label="Hero image"
                  name="heroMediaId"
                  kind="image"
                  library={library}
                  defaultValue={d.heroMediaId ?? ""}
                />
                <TextField
                  label="Display order"
                  name="displayOrder"
                  inputMode="numeric"
                  defaultValue={d.displayOrder}
                  hint="Lower comes first."
                  error={e.displayOrder}
                />
              </div>
              <MediaPicker
                label="Hero video"
                name="heroVideoId"
                kind="video"
                library={library}
                defaultValue={d.heroVideoId ?? ""}
                hint="Optional. Plays over the hero image, which stays as its poster."
              />
            </FormSection>
          </FormTabPanel>
          <FormTabPanel id="page">
            <FormSection
              title="Destination page"
              description="The page is shown once the introduction is written. Leave it empty to show a card only."
            >
              <TextAreaField
                label="Introduction"
                name="intro"
                rows={3}
                defaultValue={d.intro ?? ""}
                hint="The opening lines under the destination name."
              />
              <TextAreaField
                label="Overview"
                name="overview"
                rows={6}
                defaultValue={d.overview.join("\n\n")}
                hint="Separate paragraphs with a blank line."
              />
              <TextAreaField
                label="The NoRush view"
                name="pointOfView"
                rows={4}
                defaultValue={d.pointOfView ?? ""}
              />
              <TextAreaField
                label="Principles"
                name="pointOfViewPrinciples"
                rows={4}
                defaultValue={d.pointOfViewPrinciples.join("\n")}
                hint="One per line, e.g. Two or three bases, not five."
              />
            </FormSection>
          </FormTabPanel>
          <FormTabPanel id="special">
            <FormSection title="What makes it special">
              <RowsEditor
                name="qualities"
                addLabel="Add quality"
                errors={e}
                columns={[
                  { key: "title", label: "Title", span: 4 },
                  { key: "body", label: "Text", kind: "textarea", span: 8 },
                ]}
                initialRows={d.qualities}
              />
            </FormSection>
          </FormTabPanel>
          <FormTabPanel id="when">
            <FormSection title="When to go">
              <TextAreaField
                label="Summary"
                name="whenToGoSummary"
                rows={3}
                defaultValue={d.whenToGoSummary ?? ""}
              />
              <RowsEditor
                name="seasons"
                addLabel="Add season"
                errors={e}
                columns={[
                  { key: "name", label: "Season", span: 3 },
                  { key: "months", label: "Months", span: 3 },
                  { key: "recommended", label: "Recommended", kind: "checkbox", span: 6 },
                  { key: "note", label: "Note", kind: "textarea", span: 12 },
                ]}
                initialRows={d.seasons.map((s) => ({
                  name: s.name,
                  months: s.months,
                  note: s.note,
                  recommended: s.recommended ? "true" : "",
                }))}
              />
            </FormSection>
          </FormTabPanel>
          <FormTabPanel id="places">
            <FormSection title="Places worth time" description="The bases we suggest, in order.">
              <RowsEditor
                name="places"
                addLabel="Add place"
                errors={e}
                columns={[
                  { key: "name", label: "Place", span: 6 },
                  {
                    key: "suggested_stay",
                    label: "Suggested stay",
                    span: 6,
                    placeholder: "3–4 nights",
                  },
                  { key: "description", label: "Description", kind: "textarea", span: 12 },
                  {
                    key: "media_id",
                    label: "Photo (optional)",
                    kind: "image",
                    library,
                    span: 12,
                  },
                ]}
                initialRows={d.places.map((p) => ({
                  name: p.name,
                  suggested_stay: p.suggestedStay,
                  description: p.description,
                  media_id: p.mediaId ?? "",
                }))}
              />
            </FormSection>
            <FormSection
              title="Journeys"
              description="Tours are linked to a destination from each tour’s primary destination."
            >
              {d.tours.length === 0 ? (
                <p className="text-small text-dusk">No tours list this destination yet.</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {d.tours.map((t) => (
                    <li key={t.id} className="text-body">
                      <Link href={`/tours/${t.id}`} className="underline-offset-4 hover:underline">
                        {t.title}
                      </Link>
                      {t.isPrimary && <span className="text-small text-dusk"> · primary</span>}
                    </li>
                  ))}
                </ul>
              )}
            </FormSection>
          </FormTabPanel>
          <FormTabPanel id="travel">
            <FormSection
              title="Visa for Indian passport holders"
              description="Shown on this destination and on each of its journeys, with the date you last checked it and the official link. Visa rules change: check them against the official source before saving."
            >
              <div className="grid gap-5 md:grid-cols-2">
                <SelectField
                  label="Visa needed?"
                  name="visaRequirement"
                  options={Object.entries(VISA_REQUIREMENTS).map(([id, label]) => ({ id, label }))}
                  emptyLabel="— Not written yet —"
                  defaultValue={d.visa.requirement ?? ""}
                  error={e.visaRequirement}
                />
                <TextField
                  label="Last checked"
                  name="visaCheckedAt"
                  type="date"
                  defaultValue={d.visa.checkedAt ?? ""}
                  hint="When you last checked the official source."
                  error={e.visaCheckedAt}
                />
              </div>
              <TextAreaField
                label="How to apply"
                name="visaHowToApply"
                rows={3}
                defaultValue={d.visa.howToApply ?? ""}
                hint="A few plain sentences, e.g. Apply online through the official e-Visa site before you travel."
              />
              <div className="grid gap-5 md:grid-cols-2">
                <TextField
                  label="Processing time"
                  name="visaProcessingTime"
                  defaultValue={d.visa.processingTime ?? ""}
                  hint="e.g. About 5 working days"
                />
                <TextField
                  label="Approximate cost"
                  name="visaCost"
                  defaultValue={d.visa.cost ?? ""}
                  hint="e.g. Around ₹500 for a single entry"
                />
              </div>
              <TextField
                label="Official visa page"
                name="visaOfficialUrl"
                type="url"
                defaultValue={d.visa.officialUrl ?? ""}
                hint="The government or embassy page, starting with https://"
                error={e.visaOfficialUrl}
              />
            </FormSection>
            <FormSection
              title="Must know"
              description="Short points travellers should know before they go, grouped by topic on the page: etiquette, what a meal costs, tipping, safety and so on."
            >
              <RowsEditor
                name="mustKnow"
                addLabel="Add point"
                errors={e}
                columns={[
                  {
                    key: "topic",
                    label: "Topic",
                    kind: "select",
                    options: Object.entries(MUST_KNOW_TOPICS).map(([id, label]) => ({ id, label })),
                    span: 4,
                  },
                  {
                    key: "body",
                    label: `Point (up to ${MAX_MUST_KNOW} characters)`,
                    kind: "textarea",
                    span: 8,
                  },
                ]}
                initialRows={d.mustKnow.map((m) => ({ topic: m.topic, body: m.body }))}
              />
            </FormSection>
          </FormTabPanel>
          <FormTabPanel id="questions">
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
                initialRows={d.faqs}
              />
            </FormSection>
          </FormTabPanel>
          <FormTabPanel id="seo">
            <FormSection
              title="Search & AI"
              description="Optional overrides. Empty fields use the name and summary."
            >
              <TextField label="SEO title" name="seoTitle" defaultValue={d.seoTitle ?? ""} />
              <TextAreaField
                label="SEO description"
                name="seoDescription"
                rows={2}
                defaultValue={d.seoDescription ?? ""}
              />
              <MediaPicker
                label="Share image"
                name="shareMediaId"
                kind="image"
                library={library}
                defaultValue={d.shareMediaId ?? ""}
              />
              <div className="grid gap-5 md:grid-cols-2">
                <TextField
                  label="Last reviewed"
                  name="lastReviewedAt"
                  type="date"
                  defaultValue={d.lastReviewedAt ?? ""}
                  error={e.lastReviewedAt}
                />
                <TextField
                  label="Reviewed by"
                  name="reviewedBy"
                  defaultValue={d.reviewedBy ?? ""}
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
      </div>
    </FormTabs>
  );
}
