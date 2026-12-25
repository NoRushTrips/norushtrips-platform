import {
  BUDGET_BANDS,
  PACE_PREFERENCES,
  TRAVELLING_WITH,
  TRAVEL_DURATIONS,
  TRAVEL_PRIORITIES,
} from "@norush/domain";
import { cn } from "@norush/ui";

type Option = readonly (readonly [string, string])[];
type StepNumber = 1 | 2 | 3;

/** The answers so far as short lines, one list per step. Never the visitor's contact details. */
export function summariseAnswers(
  fd: FormData,
  months: { value: string; label: string }[],
  journeys: { slug: string; title: string }[],
): string[][] {
  const text = (name: string) => String(fd.get(name) ?? "").trim();
  const label = (options: Option, value: string) =>
    value === "not_sure" ? undefined : options.find(([v]) => v === value)?.[1];
  const count = (name: string, one: string, many: string) => {
    const n = Number(text(name));
    return n > 0 ? `${n} ${n === 1 ? one : many}` : undefined;
  };
  const line = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(" · ");
  const flexible = fd.has("datesFlexible");
  const city = text("departureCity");

  return [
    [
      line(journeys.find((j) => j.slug === text("journeySlug"))?.title, text("destinationIdea")),
      line(
        months.find((m) => m.value === text("travelMonth"))?.label ?? "Month not decided",
        flexible ? "flexible dates" : undefined,
        label(TRAVEL_DURATIONS, text("duration")),
      ),
      line(
        label(TRAVELLING_WITH, text("travellingWith")),
        count("adults", "adult", "adults"),
        count("childCount", "child", "children"),
      ),
    ],
    [
      fd
        .getAll("priorities")
        .map((v) => label(TRAVEL_PRIORITIES, String(v)))
        .filter(Boolean)
        .join(", "),
      line(label(PACE_PREFERENCES, text("pace"))),
    ],
    [line(label(BUDGET_BANDS, text("budget")), city ? `From ${city}` : undefined)],
  ].map((lines) => lines.filter(Boolean));
}

/**
 * "Your trip so far" beside the enquiry form: each step with its answers, a tick and Edit once it
 * is done (owner decision, 17 December 2026).
 */
export function EnquiryProgress({
  titles,
  answers,
  step,
  onEdit,
  className,
}: {
  titles: readonly string[];
  answers: string[][];
  step: StepNumber;
  onEdit: (step: StepNumber) => void;
  className?: string;
}) {
  return (
    <section aria-label="Your trip so far" className={className}>
      <h2 className="text-[1.25rem] leading-snug font-bold tracking-[-0.02em]">Your trip so far</h2>
      <ol className="mt-3">
        {titles.map((title, i) => {
          const n = (i + 1) as StepNumber;
          const done = n < step;
          return (
            <li
              key={title}
              aria-current={n === step ? "step" : undefined}
              className="grid grid-cols-[2.25rem_minmax(0,1fr)_auto] gap-x-2 border-t border-cloud py-3"
            >
              {done ? (
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  role="img"
                  aria-label="Done"
                  className="mt-0.5 size-5 text-pine"
                >
                  <path d="M4 10.5l4 4 8-9" />
                </svg>
              ) : (
                <span
                  aria-hidden="true"
                  className={cn(
                    "text-[1.25rem] leading-[1.2] font-bold tracking-[-0.05em] tabular-nums",
                    n === step ? "text-yellow" : "text-[#b9c4c1]",
                  )}
                >
                  {String(n).padStart(2, "0")}
                </span>
              )}
              <div className="min-w-0">
                <h3
                  className={cn(
                    "text-[1rem] leading-snug font-bold",
                    n > step && "font-medium text-dusk",
                  )}
                >
                  {title}
                </h3>
                {n <= step &&
                  answers[i]?.map((text) => (
                    <p key={text} className="mt-0.5 text-[0.9375rem] leading-snug break-words">
                      {text}
                    </p>
                  ))}
                {done && !answers[i]?.length && (
                  <p className="mt-0.5 text-[0.9375rem] leading-snug text-dusk">
                    Nothing chosen yet
                  </p>
                )}
              </div>
              {done && (
                <button
                  type="button"
                  onClick={() => onEdit(n)}
                  className="-my-2.5 min-h-11 cursor-pointer self-start px-1 text-small underline underline-offset-4 hover:decoration-yellow hover:decoration-2"
                >
                  Edit<span className="sr-only"> {title}</span>
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
