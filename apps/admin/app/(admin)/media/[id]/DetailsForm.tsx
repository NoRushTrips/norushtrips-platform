"use client";

import { useActionState } from "react";
import type { AdminMediaItem } from "@norush/database";
import { MAX_ALT_TEXT } from "@norush/domain";
import { Button } from "@norush/ui";
import { FormSection, SelectField, TextAreaField, TextField } from "@/components/form/fields";
import { useSubmitWithoutReset } from "@/components/form/useSubmitWithoutReset";
import type { FormState } from "@/lib/forms";
import { saveMediaDetailsAction } from "../actions";

export function DetailsForm({
  media,
  folders,
}: {
  media: AdminMediaItem;
  /** Every folder with its full path, e.g. "Japan / Kyoto". */
  folders: { id: string; label: string }[];
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    saveMediaDetailsAction.bind(null, media.id),
    {},
  );
  const onSubmit = useSubmitWithoutReset(action);
  const e = state.errors ?? {};

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormSection title="Details">
        <TextAreaField
          label={media.kind === "video" ? "Description" : "Alt text"}
          name="altText"
          rows={2}
          maxLength={MAX_ALT_TEXT}
          defaultValue={media.altText}
          hint={`Describe what the ${media.kind} shows.`}
          error={e.altText}
          required
        />
        <TextField label="Credit" name="credit" defaultValue={media.credit ?? ""} />
        <SelectField
          label="Folder"
          name="folderId"
          options={folders}
          emptyLabel="— Top level —"
          defaultValue={media.folderId ?? ""}
          hint="Move it by choosing another folder. Create folders on the Media page."
          error={e.folderId}
        />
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
