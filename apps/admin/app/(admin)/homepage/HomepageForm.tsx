"use client";

import { useActionState } from "react";
import {
  HOME_IDEA_COPY,
  MAX_HOME_IDEA_CAPTION,
  MAX_HOME_IDEA_HEADING,
  MAX_HOME_IDEA_TEXT,
  type ValidHomeSettings,
} from "@norush/domain";
import { Button } from "@norush/ui";
import { FormSection, TextAreaField, TextField } from "@/components/form/fields";
import { useSubmitWithoutReset } from "@/components/form/useSubmitWithoutReset";
import { MediaPicker } from "@/components/form/MediaPicker";
import type { FormState } from "@/lib/forms";
import type { MediaLibrary } from "@/lib/media-library";
import { saveHomeSettingsAction } from "./actions";

export function HomepageForm({
  settings,
  library,
}: {
  settings: ValidHomeSettings;
  library: MediaLibrary;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveHomeSettingsAction, {});
  const onSubmit = useSubmitWithoutReset(action);
  const errors = state.errors ?? {};

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormSection
        title="Hero"
        description="The opening of the homepage. Its headline and text are part of the website's approved copy."
      >
        <div className="grid gap-5 md:grid-cols-2">
          <MediaPicker
            label="Hero image"
            name="heroMediaId"
            kind="image"
            library={library}
            defaultValue={settings.heroMediaId ?? ""}
            hint="Also the video's poster, and what visitors see when the video does not play."
          />
          <MediaPicker
            label="Hero video"
            name="heroVideoId"
            kind="video"
            library={library}
            defaultValue={settings.heroVideoId ?? ""}
            hint="Optional. Plays over the hero image. Upload videos in Media."
          />
        </div>
      </FormSection>
      <FormSection
        title="The NoRush Idea"
        description="The section after the hero: one wide photo with the heading and a short text on it, then three moments with a photo and a caption each. Empty words show the approved copy (in grey); empty photos show a placeholder."
      >
        <MediaPicker
          label="Main photo"
          name="ideaMediaId"
          kind="image"
          library={library}
          defaultValue={settings.ideaMediaId ?? ""}
          hint="A wide, calm photograph of a place. The words sit on its lower left, so keep that part quiet."
        />
        <TextField
          label="Heading"
          name="ideaHeading"
          defaultValue={settings.ideaHeading ?? ""}
          placeholder={HOME_IDEA_COPY.heading}
          maxLength={MAX_HOME_IDEA_HEADING}
          error={errors.ideaHeading}
          hint={`Up to ${MAX_HOME_IDEA_HEADING} characters.`}
        />
        <TextAreaField
          label="Text"
          name="ideaText"
          rows={3}
          defaultValue={settings.ideaText ?? ""}
          placeholder={HOME_IDEA_COPY.text}
          maxLength={MAX_HOME_IDEA_TEXT}
          error={errors.ideaText}
          hint={`One or two sentences, up to ${MAX_HOME_IDEA_TEXT} characters. Let the photos do the rest.`}
        />
        <div className="flex flex-col gap-5">
          {settings.ideaMoments.map((moment, i) => (
            <div key={i} className="grid gap-5 md:grid-cols-2">
              <MediaPicker
                label={`Moment ${i + 1} photo`}
                name={`ideaMoments.${i}.mediaId`}
                kind="image"
                library={library}
                defaultValue={moment.mediaId ?? ""}
              />
              <TextField
                label={`Moment ${i + 1} caption`}
                name={`ideaMoments.${i}.caption`}
                defaultValue={moment.caption ?? ""}
                placeholder={HOME_IDEA_COPY.captions[i]}
                maxLength={MAX_HOME_IDEA_CAPTION}
                error={errors[`ideaMoments.${i}.caption`]}
              />
            </div>
          ))}
        </div>
      </FormSection>
      <div className="flex items-center gap-4">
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
    </form>
  );
}
