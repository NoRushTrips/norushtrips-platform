"use client";

import { useActionState } from "react";
import { Button } from "@norush/ui";
import { FormSection, TextAreaField, TextField } from "@/components/form/fields";
import { useSubmitWithoutReset } from "@/components/form/useSubmitWithoutReset";
import type { FormState } from "@/lib/tours";
import { createTourAction } from "../actions";

export function NewTourForm({ nextNumber }: { nextNumber: number }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createTourAction, {});
  const onSubmit = useSubmitWithoutReset(action);
  const e = state.errors ?? {};

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormSection
        title="Basics"
        description="You can fill in everything else after creating the draft."
      >
        <TextField label="Title" name="title" error={e.title} required />
        <div className="grid gap-5 md:grid-cols-2">
          <TextField
            label="Slug"
            name="slug"
            hint="Optional. Generated from the title, e.g. japan-unhurried."
            error={e.slug}
          />
          <TextField
            label="Journey number"
            name="journeyNumber"
            inputMode="numeric"
            placeholder={String(nextNumber)}
            hint={`Next free number: ${nextNumber}.`}
            error={e.journeyNumber}
          />
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          <TextField
            label="Duration (days)"
            name="durationDays"
            inputMode="numeric"
            error={e.durationDays}
            required
          />
          <TextField
            label="Pace"
            name="paceLabel"
            placeholder="Easygoing"
            error={e.paceLabel}
            required
          />
          <TextField
            label="Best season"
            name="bestSeason"
            placeholder="Spring · Autumn"
            error={e.bestSeason}
            required
          />
        </div>
        <TextAreaField
          label="Short description"
          name="shortDescription"
          rows={3}
          hint="2–3 lines for the journey card."
          error={e.shortDescription}
          required
        />
        <TextField
          label="Pacing summary"
          name="pacingSummary"
          placeholder="Tokyo 4N • Hakone 2N • Kyoto 3N"
          error={e.pacingSummary}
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
