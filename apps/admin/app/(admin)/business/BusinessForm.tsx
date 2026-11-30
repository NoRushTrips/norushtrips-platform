"use client";

import { useActionState } from "react";
import type { BusinessProfileRecord } from "@norush/database";
import { MAX_ABOUT_SUMMARY, MAX_SITE_DESCRIPTION, SOCIAL_NETWORKS, WEEKDAYS } from "@norush/domain";
import { Button } from "@norush/ui";
import { FormSection, TextAreaField, TextField } from "@/components/form/fields";
import { FormTabList, FormTabPanel, FormTabs, type FormTab } from "@/components/form/FormTabs";
import { MediaPicker } from "@/components/form/MediaPicker";
import { RowsEditor } from "@/components/form/RowsEditor";
import { useSubmitWithoutReset } from "@/components/form/useSubmitWithoutReset";
import { useUnsavedChanges } from "@/components/form/useUnsavedChanges";
import type { FormState } from "@/lib/forms";
import type { MediaLibrary } from "@/lib/media-library";
import { saveBusinessAction } from "./actions";

const tabs: FormTab[] = [
  {
    id: "contact",
    label: "Contact",
    fields: ["brandName", "phone", "whatsapp", "email", "privacyEmail"],
  },
  { id: "social", label: "Social profiles", fields: ["social"] },
  {
    id: "local",
    label: "Local SEO",
    fields: [
      "addressPostalCode",
      "addressCountry",
      "googleBusinessUrl",
      "googleMapsUrl",
      "openingHours",
      "foundedYear",
      "gstin",
      "registrations",
    ],
  },
  { id: "seo", label: "SEO & AI", fields: ["siteDescription", "aboutSummary"] },
];

const SOCIAL_HINTS: Record<keyof typeof SOCIAL_NETWORKS, string> = {
  instagram: "https://www.instagram.com/norushtrips",
  facebook: "https://www.facebook.com/norushtrips",
  youtube: "https://www.youtube.com/@norushtrips",
  linkedin: "https://www.linkedin.com/company/norushtrips",
  x: "https://x.com/norushtrips",
  pinterest: "https://www.pinterest.com/norushtrips",
};

export function BusinessForm({
  profile: p,
  library,
}: {
  profile: BusinessProfileRecord;
  library: MediaLibrary;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveBusinessAction, {});
  const onSubmit = useSubmitWithoutReset(action);
  const { dirty, formRef } = useUnsavedChanges(state);
  const e = state.errors ?? {};

  return (
    <FormTabs tabs={tabs} errors={e}>
      <div className="flex flex-col gap-6 pb-24">
        <FormTabList label="Business identity sections" />
        <form ref={formRef} onSubmit={onSubmit} className="flex flex-col gap-6">
          <FormTabPanel id="contact">
            <FormSection
              title="Contact"
              description="Shown in the website footer and given to search engines. The WhatsApp number is used by every WhatsApp button."
            >
              <div className="grid gap-5 md:grid-cols-2">
                <TextField
                  label="Brand name"
                  name="brandName"
                  defaultValue={p.brandName}
                  error={e.brandName}
                  required
                />
                <TextField
                  label="Legal company name"
                  name="legalName"
                  defaultValue={p.legalName ?? ""}
                  hint="As registered, e.g. NoRush Trips Private Limited."
                />
                <TextField
                  label="Phone"
                  name="phone"
                  type="tel"
                  defaultValue={p.phone ?? ""}
                  hint="With country code, e.g. +91 98765 43210."
                  error={e.phone}
                />
                <TextField
                  label="WhatsApp number"
                  name="whatsapp"
                  type="tel"
                  defaultValue={p.whatsapp ?? ""}
                  hint="With country code. Leave empty to hide the WhatsApp buttons."
                  error={e.whatsapp}
                />
                <TextField
                  label="General email"
                  name="email"
                  type="email"
                  defaultValue={p.email ?? ""}
                  hint="e.g. hello@norushtrips.com"
                  error={e.email}
                />
                <TextField
                  label="Privacy email"
                  name="privacyEmail"
                  type="email"
                  defaultValue={p.privacyEmail ?? ""}
                  hint="Shown on the privacy page for data requests."
                  error={e.privacyEmail}
                />
              </div>
              <TextField
                label="Working hours or response time"
                name="hoursNote"
                defaultValue={p.hoursNote ?? ""}
                hint="A short line for the footer, e.g. Mon–Sat, 10am–7pm IST. We reply within 1 working day."
              />
            </FormSection>
          </FormTabPanel>

          <FormTabPanel id="social">
            <FormSection
              title="Social profiles"
              description="Footer icons appear for the profiles you add. Search engines and AI assistants use these links to recognise the profiles as NoRush."
            >
              <div className="grid gap-5 md:grid-cols-2">
                {(Object.keys(SOCIAL_NETWORKS) as (keyof typeof SOCIAL_NETWORKS)[]).map((n) => (
                  <TextField
                    key={n}
                    label={SOCIAL_NETWORKS[n]}
                    name={`social.${n}`}
                    type="url"
                    defaultValue={p.social[n] ?? ""}
                    placeholder={SOCIAL_HINTS[n]}
                    error={e[`social.${n}`]}
                  />
                ))}
              </div>
            </FormSection>
          </FormTabPanel>

          <FormTabPanel id="local">
            <FormSection
              title="Office address"
              description="Use exactly the same name, address and phone as on your Google Business Profile: search engines compare them."
            >
              <TextField
                label="Street address"
                name="addressStreet"
                defaultValue={p.addressStreet ?? ""}
              />
              <div className="grid gap-5 md:grid-cols-2">
                <TextField
                  label="Area / locality"
                  name="addressLocality"
                  defaultValue={p.addressLocality ?? ""}
                />
                <TextField label="City" name="addressCity" defaultValue={p.addressCity ?? ""} />
                <TextField
                  label="State"
                  name="addressRegion"
                  defaultValue={p.addressRegion ?? ""}
                />
                <TextField
                  label="PIN code"
                  name="addressPostalCode"
                  inputMode="numeric"
                  defaultValue={p.addressPostalCode ?? ""}
                  error={e.addressPostalCode}
                />
                <TextField
                  label="Country code"
                  name="addressCountry"
                  defaultValue={p.addressCountry}
                  hint="Two letters, e.g. IN."
                  error={e.addressCountry}
                />
              </div>
            </FormSection>
            <FormSection title="Google">
              <div className="grid gap-5 md:grid-cols-2">
                <TextField
                  label="Google Business Profile link"
                  name="googleBusinessUrl"
                  type="url"
                  defaultValue={p.googleBusinessUrl ?? ""}
                  hint="The share link of your profile, e.g. https://g.page/…"
                  error={e.googleBusinessUrl}
                />
                <TextField
                  label="Google Maps link"
                  name="googleMapsUrl"
                  type="url"
                  defaultValue={p.googleMapsUrl ?? ""}
                  error={e.googleMapsUrl}
                />
              </div>
            </FormSection>
            <FormSection
              title="Opening hours"
              description="One row per day you are open, in 24-hour time. Keep them the same as on Google."
            >
              <RowsEditor
                name="openingHours"
                addLabel="Add day"
                errors={e}
                columns={[
                  {
                    key: "day",
                    label: "Day",
                    kind: "select",
                    options: Object.entries(WEEKDAYS).map(([id, label]) => ({ id, label })),
                    span: 4,
                  },
                  { key: "opens", label: "Opens", placeholder: "10:00", span: 4 },
                  { key: "closes", label: "Closes", placeholder: "19:00", span: 4 },
                ]}
                initialRows={p.openingHours}
              />
            </FormSection>
            <FormSection title="Trust and registrations">
              <div className="grid gap-5 md:grid-cols-2">
                <TextField
                  label="Service area"
                  name="serviceArea"
                  defaultValue={p.serviceArea ?? ""}
                  hint="Who you serve, e.g. Travellers across India."
                />
                <TextField
                  label="Year founded"
                  name="foundedYear"
                  inputMode="numeric"
                  defaultValue={p.foundedYear ?? ""}
                  error={e.foundedYear}
                />
                <TextField
                  label="GSTIN"
                  name="gstin"
                  defaultValue={p.gstin ?? ""}
                  hint="15 characters. Shown in the footer when set."
                  error={e.gstin}
                />
              </div>
              <RowsEditor
                name="registrations"
                addLabel="Add registration"
                errors={e}
                columns={[
                  {
                    key: "name",
                    label: "Body",
                    placeholder: "Ministry of Tourism, Government of India",
                    span: 7,
                  },
                  { key: "number", label: "Number", span: 5 },
                ]}
                initialRows={p.registrations}
              />
            </FormSection>
          </FormTabPanel>

          <FormTabPanel id="seo">
            <FormSection
              title="Search and sharing"
              description="Defaults for pages without their own: the description in search results and the image shown when a link is shared."
            >
              <TextAreaField
                label="Site description"
                name="siteDescription"
                rows={3}
                maxLength={MAX_SITE_DESCRIPTION}
                defaultValue={p.siteDescription ?? ""}
                hint="One or two sentences, about 150 characters."
                error={e.siteDescription}
              />
              <MediaPicker
                label="Default share image"
                name="shareMediaId"
                kind="image"
                library={library}
                defaultValue={p.shareMediaId}
                hint="Landscape, at least 1200 × 630 px."
              />
            </FormSection>
            <FormSection
              title="For AI assistants"
              description="A short factual summary that AI assistants (ChatGPT, Gemini, Perplexity) and search engines read to describe NoRush."
            >
              <TextAreaField
                label="About NoRush"
                name="aboutSummary"
                rows={5}
                maxLength={MAX_ABOUT_SUMMARY}
                defaultValue={p.aboutSummary ?? ""}
                hint="Plain facts: who you are, where you are based, what you offer and who for."
                error={e.aboutSummary}
              />
            </FormSection>
            <FormSection
              title="Site verification"
              description="Codes from Google Search Console and Bing Webmaster Tools. Paste the code or the whole meta tag."
            >
              <div className="grid gap-5 md:grid-cols-2">
                <TextField
                  label="Google Search Console"
                  name="googleVerification"
                  defaultValue={p.googleVerification ?? ""}
                />
                <TextField
                  label="Bing Webmaster Tools"
                  name="bingVerification"
                  defaultValue={p.bingVerification ?? ""}
                />
              </div>
            </FormSection>
          </FormTabPanel>

          <div className="fixed inset-x-0 bottom-0 z-10 border-t border-cloud bg-white/95 px-5 py-3 backdrop-blur md:left-64">
            <div className="flex max-w-4xl items-center gap-4">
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
