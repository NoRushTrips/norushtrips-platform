"use client";

import { useActionState } from "react";
import type { AdminDeparture, DepartureTourOption } from "@norush/database";
import { DEPARTURE_STATUSES, MAX_DEPARTURE_CAPACITY } from "@norush/domain";
import { Button } from "@norush/ui";
import { FormSection, SelectField, TextAreaField, TextField } from "@/components/form/fields";
import { useSubmitWithoutReset } from "@/components/form/useSubmitWithoutReset";
import type { FormState } from "@/lib/forms";
import { saveDepartureAction } from "./actions";

const STATUS_LABELS = { scheduled: "Scheduled", closed: "Closed", cancelled: "Cancelled" };

/** Creates a departure when `departure` is omitted, otherwise edits it. */
export function DepartureForm({
  departure,
  tours,
  tourId,
}: {
  departure?: AdminDeparture;
  tours: DepartureTourOption[];
  /** Preselected tour for a new departure. */
  tourId?: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    saveDepartureAction.bind(null, departure?.id),
    {},
  );
  const onSubmit = useSubmitWithoutReset(action);
  const e = state.errors ?? {};

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormSection title="Departure">
        <SelectField
          label="Tour"
          name="tourId"
          options={tours}
          emptyLabel="— Choose a tour —"
          defaultValue={departure?.tour.id ?? tourId ?? ""}
          hint="Only tours sold as fixed departures are listed."
          error={e.tourId}
          required
        />
        <div className="grid gap-5 md:grid-cols-2">
          <TextField
            label="Start date"
            name="startDate"
            type="date"
            defaultValue={departure?.startDate}
            error={e.startDate}
            required
          />
          <TextField
            label="End date"
            name="endDate"
            type="date"
            defaultValue={departure?.endDate}
            hint="Leave empty to use the tour’s length."
            error={e.endDate}
          />
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <SelectField
            label="Status"
            name="status"
            options={DEPARTURE_STATUSES.map((s) => ({ id: s, label: STATUS_LABELS[s] }))}
            defaultValue={departure?.status ?? "scheduled"}
            error={e.status}
          />
          <TextField
            label="Places"
            name="capacity"
            inputMode="numeric"
            defaultValue={departure?.capacity ?? ""}
            hint={`Optional. Group size, up to ${MAX_DEPARTURE_CAPACITY}.`}
            error={e.capacity}
          />
        </div>
      </FormSection>

      <FormSection
        title="Price"
        description="Optional. Leave empty to use the tour’s indicative price."
      >
        <div className="grid gap-5 md:grid-cols-[1fr_10rem]">
          <TextField
            label="Price per person"
            name="priceAmount"
            inputMode="decimal"
            defaultValue={departure?.priceAmount ?? ""}
            hint="e.g. 285000"
            error={e.priceAmount}
          />
          <TextField
            label="Currency"
            name="priceCurrency"
            defaultValue={departure?.priceCurrency ?? "INR"}
            error={e.priceCurrency}
          />
        </div>
      </FormSection>

      <FormSection title="Notes" description="Internal only.">
        <TextAreaField label="Notes" name="notes" rows={3} defaultValue={departure?.notes ?? ""} />
      </FormSection>

      <div className="flex items-center gap-4">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : departure ? "Save changes" : "Create departure"}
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
