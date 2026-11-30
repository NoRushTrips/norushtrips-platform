"use client";

import { useActionState } from "react";
import { MAX_STORY_QUOTE } from "@norush/domain";
import type { AdminStoryRecord, Option } from "@norush/database";
import { Button } from "@norush/ui";
import { FormSection, SelectField, TextAreaField, TextField } from "@/components/form/fields";
import { useSubmitWithoutReset } from "@/components/form/useSubmitWithoutReset";
import { MediaPicker } from "@/components/form/MediaPicker";
import type { FormState } from "@/lib/forms";
import type { MediaLibrary } from "@/lib/media-library";
import { saveStoryAction } from "./actions";

/** Creates a story (as a draft) when `story` is omitted, otherwise edits it. */
export function StoryForm({
  story,
  tours,
  library,
}: {
  story?: AdminStoryRecord;
  tours: Option[];
  library: MediaLibrary;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    saveStoryAction.bind(null, story?.id),
    {},
  );
  const onSubmit = useSubmitWithoutReset(action);
  const e = state.errors ?? {};

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormSection
        title="Story"
        description="Shown on the homepage under “From people who stayed”, up to three at a time. Use the traveller’s own words, and publish only with their permission."
      >
        <TextAreaField
          label="In their words"
          name="quote"
          rows={3}
          maxLength={MAX_STORY_QUOTE}
          defaultValue={story?.quote}
          hint={`One or two sentences, up to ${MAX_STORY_QUOTE} characters. Shown in handwriting.`}
          error={e.quote}
          required
        />
        <div className="grid gap-5 md:grid-cols-2">
          <TextField
            label="Where they stayed"
            name="place"
            defaultValue={story?.place}
            hint="e.g. Kyoto, Japan"
            error={e.place}
            required
          />
          <TextField
            label="Traveller’s name"
            name="travellerName"
            defaultValue={story?.travellerName ?? ""}
            hint="Optional, as they agreed to be named, e.g. Anita and Raj."
            error={e.travellerName}
          />
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <SelectField
            label="Journey"
            name="tourId"
            options={tours}
            emptyLabel="— None —"
            defaultValue={story?.tourId ?? ""}
            hint="Optional: the journey they took."
          />
          <TextField
            label="Order"
            name="position"
            inputMode="numeric"
            defaultValue={String(story?.position ?? 0)}
            hint="Lowest first."
            error={e.position}
          />
        </div>
        <MediaPicker
          label="Traveller photo"
          name="mediaId"
          kind="image"
          library={library}
          defaultValue={story?.mediaId ?? ""}
        />
      </FormSection>
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : story ? "Save changes" : "Create story"}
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
