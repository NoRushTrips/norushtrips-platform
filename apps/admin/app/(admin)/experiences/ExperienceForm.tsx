"use client";

import { useActionState } from "react";
import type { AdminExperienceRecord, Option } from "@norush/database";
import { Button } from "@norush/ui";
import { FormSection, SelectField, TextAreaField, TextField } from "@/components/form/fields";
import { useSubmitWithoutReset } from "@/components/form/useSubmitWithoutReset";
import { MediaPicker } from "@/components/form/MediaPicker";
import type { FormState } from "@/lib/forms";
import type { MediaLibrary } from "@/lib/media-library";
import { saveExperienceAction } from "./actions";

/** Creates an experience when `experience` is omitted, otherwise edits it. */
export function ExperienceForm({
  experience,
  destinations,
  library,
}: {
  experience?: AdminExperienceRecord;
  destinations: Option[];
  library: MediaLibrary;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    saveExperienceAction.bind(null, experience?.id),
    {},
  );
  const onSubmit = useSubmitWithoutReset(action);
  const e = state.errors ?? {};

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormSection
        title="Experience"
        description="Shown on the journey pages of the tours that use it."
      >
        <TextField
          label="Title"
          name="title"
          defaultValue={experience?.title}
          error={e.title}
          required
        />
        <TextAreaField
          label="Description"
          name="description"
          rows={3}
          defaultValue={experience?.description}
          hint="One or two sentences."
          error={e.description}
          required
        />
        <div className="grid gap-5 md:grid-cols-2">
          <SelectField
            label="Destination"
            name="destinationId"
            options={destinations}
            emptyLabel="— None —"
            defaultValue={experience?.destinationId ?? ""}
          />
          <MediaPicker
            label="Image"
            name="mediaId"
            kind="image"
            library={library}
            defaultValue={experience?.mediaId ?? ""}
          />
        </div>
      </FormSection>
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : experience ? "Save changes" : "Create experience"}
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
