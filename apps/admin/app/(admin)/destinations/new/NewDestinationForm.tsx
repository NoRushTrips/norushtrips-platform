"use client";

import { useActionState } from "react";
import { Button } from "@norush/ui";
import { FormSection, TextAreaField, TextField } from "@/components/form/fields";
import { useSubmitWithoutReset } from "@/components/form/useSubmitWithoutReset";
import type { FormState } from "@/lib/forms";
import { createDestinationAction } from "../actions";

export function NewDestinationForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createDestinationAction, {});
  const onSubmit = useSubmitWithoutReset(action);
  const e = state.errors ?? {};

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormSection
        title="Basics"
        description="You can fill in everything else after creating the draft."
      >
        <div className="grid gap-5 md:grid-cols-2">
          <TextField label="Name" name="name" error={e.name} required />
          <TextField
            label="Slug"
            name="slug"
            hint="Optional. Generated from the name, e.g. japan."
            error={e.slug}
          />
        </div>
        <TextAreaField
          label="Summary"
          name="summary"
          rows={2}
          hint="One line for the destination card."
          error={e.summary}
          required
        />
      </FormSection>
      {state.message && (
        <p role="alert" className="text-small text-terracotta-deep">
          {state.message}
        </p>
      )}
      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Creating…" : "Create draft"}
      </Button>
    </form>
  );
}
