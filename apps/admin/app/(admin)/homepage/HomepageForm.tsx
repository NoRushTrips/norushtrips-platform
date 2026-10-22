"use client";

import { useActionState } from "react";
import type { Option } from "@norush/database";
import type { ValidHomeSettings } from "@norush/domain";
import { Button } from "@norush/ui";
import { FormSection, SelectField } from "@/components/form/fields";
import { useSubmitWithoutReset } from "@/components/form/useSubmitWithoutReset";
import type { FormState } from "@/lib/forms";
import { saveHomeSettingsAction } from "./actions";

export function HomepageForm({
  settings,
  media,
  videos,
}: {
  settings: ValidHomeSettings;
  media: Option[];
  videos: Option[];
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveHomeSettingsAction, {});
  const onSubmit = useSubmitWithoutReset(action);

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormSection
        title="Hero"
        description="The opening of the homepage. Its headline and text are part of the website's approved copy."
      >
        <div className="grid gap-5 md:grid-cols-2">
          <SelectField
            label="Hero image"
            name="heroMediaId"
            options={media}
            emptyLabel="— Bundled placeholder —"
            defaultValue={settings.heroMediaId ?? ""}
            hint="Also the video's poster, and what visitors see when the video does not play."
          />
          <SelectField
            label="Hero video"
            name="heroVideoId"
            options={videos}
            emptyLabel="— None —"
            defaultValue={settings.heroVideoId ?? ""}
            hint="Optional. Plays over the hero image. Upload videos in Media."
          />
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
