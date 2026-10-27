"use client";

import { useActionState } from "react";
import type { AdminAccommodationRecord, Option } from "@norush/database";
import { Button } from "@norush/ui";
import { FormSection, SelectField, TextAreaField, TextField } from "@/components/form/fields";
import { useSubmitWithoutReset } from "@/components/form/useSubmitWithoutReset";
import { MediaPicker } from "@/components/form/MediaPicker";
import type { FormState } from "@/lib/forms";
import type { MediaLibrary } from "@/lib/media-library";
import { saveAccommodationAction } from "./actions";

/** Creates a place to stay when `accommodation` is omitted, otherwise edits it. */
export function AccommodationForm({
  accommodation,
  destinations,
  library,
}: {
  accommodation?: AdminAccommodationRecord;
  destinations: Option[];
  library: MediaLibrary;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    saveAccommodationAction.bind(null, accommodation?.id),
    {},
  );
  const onSubmit = useSubmitWithoutReset(action);
  const e = state.errors ?? {};

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormSection
        title="Place to stay"
        description="Shown under Stays on the journey pages of the tours that use it."
      >
        <div className="grid gap-5 md:grid-cols-[1fr_14rem]">
          <TextField
            label="Name"
            name="name"
            defaultValue={accommodation?.name}
            hint="Can be descriptive until a property is confirmed, e.g. A ryokan with a private onsen."
            error={e.name}
            required
          />
          <TextField
            label="Location"
            name="location"
            defaultValue={accommodation?.location}
            placeholder="Hakone"
            error={e.location}
            required
          />
        </div>
        <TextAreaField
          label="Description"
          name="description"
          rows={3}
          defaultValue={accommodation?.description}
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
            defaultValue={accommodation?.destinationId ?? ""}
          />
          <MediaPicker
            label="Image"
            name="mediaId"
            kind="image"
            library={library}
            defaultValue={accommodation?.mediaId ?? ""}
          />
        </div>
      </FormSection>
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : accommodation ? "Save changes" : "Create place to stay"}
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
