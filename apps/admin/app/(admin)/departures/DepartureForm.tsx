"use client";

import { useActionState, useState } from "react";
import type { AdminDeparture, DepartureTourOption } from "@norush/database";
import { DEPARTURE_STATUSES, MAX_DEPARTURE_CAPACITY, departureEndDate } from "@norush/domain";
import { Button } from "@norush/ui";
import { FormSection, SelectField, TextAreaField, TextField } from "@/components/form/fields";
import { useSubmitWithoutReset } from "@/components/form/useSubmitWithoutReset";
import { formatDay } from "@/lib/format";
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

  // The end date is worked out from the start date and the tour's length unless one is typed
  // (owner request, 25 December 2026). A stored end date that matches the length counts as worked
  // out, so changing the start date moves it too.
  const [chosenTourId, setChosenTourId] = useState(departure?.tour.id ?? tourId ?? "");
  const [startDate, setStartDate] = useState(departure?.startDate ?? "");
  const storedIsWorkedOut =
    departure &&
    departure.endDate === departureEndDate(departure.startDate, departure.durationDays);
  const [endDate, setEndDate] = useState(storedIsWorkedOut ? "" : (departure?.endDate ?? ""));
  const days = tours.find((t) => t.id === chosenTourId)?.durationDays;
  const workedOut = days ? departureEndDate(startDate, days) : undefined;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormSection title="Departure">
        <SelectField
          label="Tour"
          name="tourId"
          options={tours}
          emptyLabel="— Choose a tour —"
          defaultValue={departure?.tour.id ?? tourId ?? ""}
          onChange={(event) => setChosenTourId(event.target.value)}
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
            onChange={(event) => setStartDate(event.target.value)}
            error={e.startDate}
            required
          />
          <TextField
            label="End date (optional)"
            name="endDate"
            type="date"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            hint={
              days
                ? `Leave empty to work it out from the tour’s ${days} days.`
                : "Leave empty to work it out from the tour’s length."
            }
            error={e.endDate}
          />
        </div>
        <p role="status" className="-mt-2 text-small text-dusk">
          {endDate
            ? `Ends on ${formatDay(endDate)}, as typed.`
            : workedOut
              ? `Ends on ${formatDay(workedOut)} (${days} days).`
              : "Choose a tour and a start date to see the end date."}
        </p>
        <SelectField
          label="Status"
          name="status"
          options={DEPARTURE_STATUSES.map((s) => ({ id: s, label: STATUS_LABELS[s] }))}
          defaultValue={departure?.status ?? "scheduled"}
          error={e.status}
        />
      </FormSection>

      <FormSection
        title="Group size and bookings"
        description="Bookings are counted by hand here until online bookings exist."
      >
        <div className="grid gap-5 md:grid-cols-3">
          <TextField
            label="Minimum group size"
            name="minGroupSize"
            inputMode="numeric"
            defaultValue={departure?.minGroupSize ?? ""}
            hint="Optional. The fewest travellers it runs with."
            error={e.minGroupSize}
          />
          <TextField
            label="Maximum group size"
            name="capacity"
            inputMode="numeric"
            defaultValue={departure?.capacity ?? ""}
            hint={`Optional. Up to ${MAX_DEPARTURE_CAPACITY}.`}
            error={e.capacity}
          />
          <BookedCounter defaultValue={departure?.bookedCount ?? 0} error={e.bookedCount} />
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

/** Places booked, with − and + to count one at a time; the number can also be typed. */
function BookedCounter({ defaultValue, error }: { defaultValue: number; error?: string }) {
  const [count, setCount] = useState(String(defaultValue));
  const step = (by: number) =>
    setCount((c) => String(Math.max((Number.parseInt(c, 10) || 0) + by, 0)));
  const stepClass =
    "flex size-12 shrink-0 items-center justify-center rounded-input border border-cloud bg-white text-body-lg font-medium hover:border-ink";
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="bookedCount" className="text-small font-medium">
        Booked
      </label>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="One fewer booked"
          className={stepClass}
        >
          −
        </button>
        <input
          id="bookedCount"
          name="bookedCount"
          inputMode="numeric"
          value={count}
          onChange={(event) => setCount(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "bookedCount-error" : "bookedCount-hint"}
          className="h-12 w-full min-w-0 rounded-input border border-cloud bg-white px-3 text-center text-body tabular-nums"
        />
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="One more booked"
          className={stepClass}
        >
          +
        </button>
      </div>
      {error ? (
        <p id="bookedCount-error" className="text-small text-terracotta-deep">
          {error}
        </p>
      ) : (
        <p id="bookedCount-hint" className="text-small text-dusk">
          Places booked so far. Save to keep the count.
        </p>
      )}
    </div>
  );
}
