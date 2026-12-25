"use client";

// Plan Your Trip enquiry form (blueprint §11, Phase 11): three steps in one form. Every step stays
// mounted so values survive Back/Next; before hydration all steps show, so the form still works
// without JavaScript. The server validates everything again. Never name an input after a form
// property ("name", "children", "action"…): it would shadow that property on the form element.
import Link from "next/link";
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  BUDGET_BANDS,
  CUSTOMISE_CHANGES,
  MAX_ADULTS,
  MAX_CHILDREN,
  MAX_NOTES,
  PACE_PREFERENCES,
  TRAVELLING_WITH,
  TRAVEL_DURATIONS,
  TRAVEL_PRIORITIES,
} from "@norush/domain";
import { Button, Eyebrow, Heading, Text, cn } from "@norush/ui";
import { submitEnquiryAction } from "@/app/(site)/plan-your-trip/actions";
import type { EnquiryState } from "@/lib/enquiries";
import { readAttribution } from "./attribution";
import { EnquiryProgress, summariseAnswers } from "./EnquiryProgress";

export type JourneyOption = { slug: string; title: string };
export type MonthOption = { value: string; label: string };

const STEPS = [
  { title: "Your trip", intro: "Where, when and who is coming." },
  { title: "How you like to travel", intro: "What matters most, and at what pace." },
  { title: "How to reach you", intro: "So we can come back with ideas." },
] as const;

const inputClass =
  "w-full rounded-input border-[1.5px] border-cloud bg-white px-3.5 py-2.5 text-body text-ink placeholder:text-dusk/70 focus:border-pine aria-[invalid=true]:border-red";

// True once the form runs in the browser; false during server rendering and hydration.
const noSubscription = () => () => {};
const useHydrated = () =>
  useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );

export function EnquiryForm({
  journeys,
  months,
  renderedAt,
  selectedJourney,
  customise = false,
  intro,
  startingPoint,
  startingPointSmall,
}: {
  journeys: JourneyOption[];
  months: MonthOption[];
  /** Server time the form was rendered (ms), for the fill-time spam check. */
  renderedAt: number;
  /** Set when the visitor came from Plan This Journey (entry route B). */
  selectedJourney?: JourneyOption;
  /** "Customise for your group": the chosen journey, changed for the traveller's own group. */
  customise?: boolean;
  /** The left column: the page title and lead, always shown. */
  intro: ReactNode;
  /** Under the intro on step 1: the chosen journey, or How it works. */
  startingPoint: ReactNode;
  /** Under the intro from step 2, above the answers so far: the chosen journey as one short row. */
  startingPointSmall?: ReactNode;
}) {
  const [state, formAction, pending] = useActionState<EnquiryState, FormData>(submitEnquiryAction, {
    status: "idle",
  });
  const [, startTransition] = useTransition();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [answers, setAnswers] = useState<string[][]>([]);
  const hydrated = useHydrated();
  const formRef = useRef<HTMLFormElement>(null);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const doneHeading = useRef<HTMLHeadingElement>(null);
  const e = state.errors ?? {};
  // A journey chosen before the form is shown as its own card, so the summary leaves it out.
  const journeyChoices = selectedJourney ? [] : journeys;

  // Server-side errors: show the first step that has one (adjusting state while rendering, as
  // React recommends for responding to a new result).
  const [handled, setHandled] = useState(state);
  if (handled !== state) {
    setHandled(state);
    if (state.status === "invalid" && state.step) setStep(state.step);
  }

  useEffect(() => {
    if (state.status === "sent") doneHeading.current?.focus();
  }, [state]);

  function readAnswers() {
    if (formRef.current) {
      setAnswers(summariseAnswers(new FormData(formRef.current), months, journeyChoices));
    }
  }

  /** Opens a step with the top of the form in view; the page stays still if it already is. */
  function go(next: 1 | 2 | 3) {
    readAnswers();
    setStep(next);
    requestAnimationFrame(() => {
      stepHeading.current?.focus({ preventScroll: true });
      const form = formRef.current;
      if (!form) return;
      const top = form.getBoundingClientRect().top;
      if (
        top < parseFloat(getComputedStyle(form).scrollMarginTop) ||
        top > window.innerHeight / 3
      ) {
        form.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  /** Checks the browser's built-in rules for the fields on the current step only. */
  function stepIsValid(): boolean {
    const fieldset = formRef.current?.querySelector<HTMLFieldSetElement>(`[data-step="${step}"]`);
    const invalid = fieldset
      ? Array.from(fieldset.elements).find(
          (el): el is HTMLInputElement =>
            "checkValidity" in el && !(el as HTMLInputElement).checkValidity(),
        )
      : undefined;
    invalid?.reportValidity();
    return !invalid;
  }

  // Next is a plain button: a submit button would make the browser validate the whole form,
  // including required fields on later, hidden steps, and silently block it.
  function next() {
    if (step < 3 && stepIsValid()) go((step + 1) as 2 | 3);
  }

  // Enter in a text field on steps 1–2 means Next, not submit.
  function onKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    const target = event.target as HTMLElement;
    if (event.key === "Enter" && hydrated && step < 3 && target.tagName === "INPUT") {
      event.preventDefault();
      next();
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (hydrated && step < 3) return next();
    const fd = new FormData(event.currentTarget);
    const attribution = readAttribution();
    if (attribution) fd.set("attribution", JSON.stringify(attribution));
    // Not formAction(fd) directly: that would reset the form after a failed submission.
    startTransition(() => formAction(fd));
  }

  const sent = state.status === "sent";
  const started = hydrated && step > 1 && !sent;
  const progress = {
    titles: STEPS.map((s) => s.title),
    answers,
    step,
    onEdit: go,
  };
  const shown = (n: number) => !hydrated || step === n;

  const sentMessage = (
    <div className="flex flex-col gap-4 rounded-[1.5rem] bg-white shadow-[0_18px_44px_-18px_rgb(14_30_30/0.28),0_0_0_1px_var(--color-cloud)] p-8 md:p-12">
      <Eyebrow>Enquiry Sent</Eyebrow>
      <Heading as="h2" size="h2" ref={doneHeading} tabIndex={-1} className="outline-none">
        We’ve got it.
      </Heading>
      <Text size="body-lg" className="max-w-2xl text-ink">
        We’ll look at what you’ve shared and come back with how we think this journey could work
        best for you.
      </Text>
      <Link href="/journeys" className="self-start text-body underline underline-offset-4">
        Keep exploring journeys
      </Link>
    </div>
  );

  const form = (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      onKeyDown={onKeyDown}
      onChange={readAnswers}
      aria-labelledby="enquiry-title"
      className="relative flex scroll-mt-[calc(var(--nav-bottom)+1.5rem)] flex-col gap-6 rounded-[1.25rem] bg-white shadow-[0_18px_44px_-18px_rgb(14_30_30/0.28),0_0_0_1px_var(--color-cloud)] p-5 md:p-7"
    >
      <h2 id="enquiry-title" className="sr-only">
        Tell us about your trip
      </h2>
      {hydrated && (
        <div className="flex items-center gap-4">
          <ol className="flex flex-1 gap-2" aria-label="Progress">
            {STEPS.map((s, i) => (
              <li
                key={s.title}
                aria-current={step === i + 1 ? "step" : undefined}
                className={cn("h-1 flex-1 rounded-full", i + 1 <= step ? "bg-yellow" : "bg-cloud")}
              >
                <span className="sr-only">
                  Step {i + 1}: {s.title}
                  {i + 1 < step ? " (done)" : ""}
                </span>
              </li>
            ))}
          </ol>
          <span aria-hidden="true" className="text-small text-dusk">
            Step {step} of 3
          </span>
        </div>
      )}

      {/* Spam checks (see lib/enquiries.ts). */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="startedAt" value={renderedAt} />
      <input type="hidden" name="entry" value={selectedJourney ? "journey" : ""} />

      {/* Step 1 — trip basics */}
      <Step n={1} shown={shown(1)} current={hydrated && step === 1} headingRef={stepHeading}>
        {selectedJourney ? (
          // The journey itself is shown beside the form (SelectedJourney).
          <>
            <input type="hidden" name="journeySlug" value={selectedJourney.slug} />
            {customise && (
              <>
                <input type="hidden" name="customise" value="1" />
                <Choices
                  legend="What would you like to change?"
                  hint="Optional. Choose any that apply; you can tell us more at the end."
                  name="customiseChanges"
                  type="checkbox"
                  options={CUSTOMISE_CHANGES}
                  error={e.customiseChanges}
                />
              </>
            )}
          </>
        ) : (
          <div className="grid gap-x-4 gap-y-5 md:grid-cols-2">
            <Field label="A journey to start from" name="journeySlug" hint="Optional.">
              <select id="journeySlug" name="journeySlug" defaultValue="" className={inputClass}>
                <option value="">No particular journey</option>
                {journeys.map((j) => (
                  <option key={j.slug} value={j.slug}>
                    {j.title}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              label="Where would you like to go?"
              name="destinationIdea"
              hint="A country, a region or just an idea."
              error={e.destinationIdea}
            >
              <input
                id="destinationIdea"
                name="destinationIdea"
                maxLength={200}
                className={inputClass}
              />
            </Field>
          </div>
        )}

        <div className="grid gap-x-4 gap-y-5 md:grid-cols-2">
          <Field label="When would you like to go?" name="travelMonth" error={e.travelMonth}>
            <select id="travelMonth" name="travelMonth" defaultValue="" className={inputClass}>
              <option value="">Not sure yet</option>
              {months.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2.5 text-body">
              <input type="checkbox" name="datesFlexible" className="size-4 accent-pine" />
              My dates are flexible
            </label>
          </Field>
          <Field label="For how long?" name="duration" error={e.duration}>
            <select id="duration" name="duration" defaultValue="" className={inputClass}>
              <option value="">Choose a length</option>
              {TRAVEL_DURATIONS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Choices
          legend="Who is travelling?"
          name="travellingWith"
          type="radio"
          options={TRAVELLING_WITH}
          error={e.travellingWith}
          required
        />

        <div className="grid max-w-[20rem] grid-cols-2 gap-4">
          <Field label="Adults" name="adults" error={e.adults}>
            <input
              id="adults"
              name="adults"
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_ADULTS}
              defaultValue={2}
              required
              className={inputClass}
            />
          </Field>
          <Field label="Children" name="childCount" error={e.children}>
            <input
              id="childCount"
              name="childCount"
              type="number"
              inputMode="numeric"
              min={0}
              max={MAX_CHILDREN}
              defaultValue={0}
              className={inputClass}
            />
          </Field>
        </div>
      </Step>

      {/* Step 2 — travel preferences */}
      <Step n={2} shown={shown(2)} current={hydrated && step === 2} headingRef={stepHeading}>
        <Choices
          legend="What matters most to you?"
          hint="Choose as many as you like."
          name="priorities"
          type="checkbox"
          options={TRAVEL_PRIORITIES}
          error={e.priorities}
        />
        <Choices
          legend="What pace suits you?"
          name="pace"
          type="radio"
          options={PACE_PREFERENCES}
          error={e.pace}
        />
      </Step>

      {/* Step 3 — practical details */}
      <Step n={3} shown={shown(3)} current={hydrated && step === 3} headingRef={stepHeading}>
        <Choices
          legend="Budget per person, excluding flights"
          name="budget"
          type="radio"
          options={BUDGET_BANDS}
          error={e.budget}
        />
        <div className="grid gap-x-4 gap-y-5 md:grid-cols-2">
          <Field label="Your name" name="fullName" error={e.name}>
            <input
              id="fullName"
              name="fullName"
              autoComplete="name"
              maxLength={120}
              required
              aria-invalid={e.name ? true : undefined}
              className={inputClass}
            />
          </Field>
          <Field label="Travelling from" name="departureCity" hint="Your departure city. Optional.">
            <input
              id="departureCity"
              name="departureCity"
              autoComplete="address-level2"
              maxLength={80}
              className={inputClass}
            />
          </Field>
        </div>
        <div className="grid gap-x-4 gap-y-5 md:grid-cols-2">
          <Field
            label="Mobile / WhatsApp"
            name="phone"
            hint="With country code if outside India."
            error={e.phone}
          >
            <input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              aria-invalid={e.phone ? true : undefined}
              className={inputClass}
            />
          </Field>
          <Field label="Email" name="email" error={e.email}>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              aria-invalid={e.email ? true : undefined}
              className={inputClass}
            />
          </Field>
        </div>
        <Field
          label="Anything else we should know?"
          name="notes"
          hint="Occasions, mobility needs, places you have already been. Optional."
          error={e.notes}
        >
          <textarea id="notes" name="notes" rows={2} maxLength={MAX_NOTES} className={inputClass} />
        </Field>
        <p className="text-small text-dusk">
          We use these details only to plan your trip and to contact you about it. See our{" "}
          <Link href="/privacy" className="underline underline-offset-2">
            privacy notice
          </Link>
          .
        </p>
      </Step>

      {state.message && state.status !== "idle" && (
        <p role="alert" className="text-body text-red">
          {state.message}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        {hydrated && step > 1 && (
          <Button variant="secondary" onClick={() => go((step - 1) as 1 | 2)}>
            Back
          </Button>
        )}
        {hydrated && step < 3 ? (
          <Button onClick={next}>Next</Button>
        ) : (
          <Button type="submit" disabled={pending}>
            {pending ? "Sending…" : "Send enquiry"}
          </Button>
        )}
      </div>
    </form>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
      {/* Stays in view beside the form when the screen is tall enough to show all of it. */}
      <div className="lg:self-start lg:[@media(min-height:46rem)]:sticky lg:[@media(min-height:46rem)]:top-[calc(var(--nav-bottom)+1.5rem)]">
        {intro}
        {started ? (
          <div className="mt-6 flex flex-col gap-7">
            {startingPointSmall}
            <EnquiryProgress {...progress} className="hidden lg:block" />
          </div>
        ) : (
          startingPoint
        )}
      </div>
      <div id="enquiry" className="flex min-w-0 scroll-mt-28 flex-col gap-8">
        {sent ? sentMessage : form}
        {/* On phones the answers come after the form, so they never push it down. */}
        {started && <EnquiryProgress {...progress} className="lg:hidden" />}
      </div>
    </div>
  );
}

function Step({
  n,
  shown,
  current,
  headingRef,
  children,
}: {
  n: 1 | 2 | 3;
  shown: boolean;
  current: boolean;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  children: ReactNode;
}) {
  const { title, intro } = STEPS[n - 1]!;
  return (
    <fieldset data-step={n} hidden={!shown} className="flex flex-col gap-5">
      <legend className="sr-only">{title}</legend>
      <div className="flex flex-col gap-1">
        <h3
          ref={current ? headingRef : undefined}
          tabIndex={-1}
          className="text-h3 font-title outline-none"
        >
          {title}
        </h3>
        <p className="text-body text-ink">{intro}</p>
      </div>
      {children}
    </fieldset>
  );
}

function Field({
  label,
  name,
  hint,
  error,
  children,
}: {
  label: string;
  name: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-body font-medium">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-small text-dusk">{hint}</p>}
      {error && (
        <p id={`${name}-error`} className="text-small text-red">
          {error}
        </p>
      )}
    </div>
  );
}

function Choices({
  legend,
  hint,
  name,
  type,
  options,
  error,
  required,
}: {
  legend: string;
  hint?: string;
  name: string;
  type: "radio" | "checkbox";
  options: readonly (readonly [string, string])[];
  error?: string;
  required?: boolean;
}) {
  return (
    <fieldset className="flex flex-col gap-2.5" aria-invalid={error ? true : undefined}>
      <legend className="mb-1 text-body font-medium">{legend}</legend>
      {hint && <p className="-mt-2 text-small text-dusk">{hint}</p>}
      <div className="flex flex-wrap gap-2">
        {options.map(([value, label], i) => (
          <label
            key={value}
            className="flex cursor-pointer items-center gap-2 rounded-input border-[1.5px] border-cloud px-3 py-2.5 text-[0.9375rem] transition-colors has-[:checked]:border-pine has-[:checked]:bg-yellow-tint"
          >
            <input
              type={type}
              name={name}
              value={value}
              required={required && i === 0}
              className="size-4 accent-pine"
            />
            {label}
          </label>
        ))}
      </div>
      {error && <p className="text-small text-red">{error}</p>}
    </fieldset>
  );
}
