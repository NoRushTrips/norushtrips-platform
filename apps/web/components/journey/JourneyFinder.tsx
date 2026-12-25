"use client";

// The Journeys page finder (owner decisions, 25 December 2026): one filter panel above the journey
// cards, laid out after the owner's reference. How you travel as buttons; search, region, travel
// month, type and pace as fields; price and length as sliders; and the count. The choices live in
// the page address (?travel=group&region=ladakh&month=6&days=7-10), so a filtered list can be
// shared; the page itself stays static and lists every journey without script.
import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { MONTH_NAMES, TOUR_TYPES } from "@norush/domain";
import { cn } from "@norush/ui";
import { PLAN_YOUR_TRIP_HREF } from "../site/navigation";
import { JourneyGrid } from "./JourneyGrid";
import type { JourneyCardData } from "./types";

const TRAVEL = [
  { id: "", label: "All journeys", icon: "all", test: () => true },
  {
    id: "group",
    label: "Group departures",
    icon: "group",
    test: (j: JourneyCardData) => j.isGroup,
  },
  {
    id: "private",
    label: "Private journeys",
    icon: "private",
    test: (j: JourneyCardData) => j.isPrivate,
  },
] as const;

type Filters = {
  travel: string;
  q: string;
  region: string;
  month: string;
  type: string;
  pace: string;
  /** "min-max", or empty for the full range. */
  price: string;
  days: string;
};
const NONE: Filters = {
  travel: "",
  q: "",
  region: "",
  month: "",
  type: "",
  pace: "",
  price: "",
  days: "",
};
const KEYS = Object.keys(NONE) as (keyof Filters)[];

const PRICE_STEP = 5000;

type Range = { min: number; max: number };

function parseRange(value: string, bounds: Range): Range {
  const [lo, hi] = value.split("-").map(Number);
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return bounds;
  const min = Math.min(Math.max(lo!, bounds.min), bounds.max);
  return { min, max: Math.max(Math.min(hi!, bounds.max), min) };
}

/** The empty string when the range is the whole span, so the address stays short. */
function rangeValue(r: Range, bounds: Range) {
  return r.min <= bounds.min && r.max >= bounds.max ? "" : `${r.min}-${r.max}`;
}

function boundsOf(values: number[], step = 1): Range {
  if (values.length === 0) return { min: 0, max: 0 };
  return {
    min: Math.floor(Math.min(...values) / step) * step,
    max: Math.ceil(Math.max(...values) / step) * step,
  };
}

function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-GB", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

const searchable = (j: JourneyCardData) =>
  [j.title, j.geography.destination, ...(j.geography.regions ?? []), j.pacingSummary]
    .join(" ")
    .toLowerCase();

export function JourneyFinder({ journeys }: { journeys: JourneyCardData[] }) {
  const [filters, setFilters] = useState<Filters>(NONE);
  const [panelOpen, setPanelOpen] = useState(false);

  // Start from the address, once in the browser.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = { ...NONE };
    for (const key of KEYS) fromUrl[key] = params.get(key) ?? "";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the address after hydration
    if (KEYS.some((k) => fromUrl[k])) setFilters(fromUrl);
  }, []);

  function update(next: Filters) {
    setFilters(next);
    const params = new URLSearchParams(window.location.search);
    for (const k of KEYS) {
      if (next[k]) params.set(k, next[k]);
      else params.delete(k);
    }
    const query = params.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  }
  const set = (key: keyof Filters, value: string) => update({ ...filters, [key]: value });

  const options = useMemo(() => {
    const regions = new Map<string, string>();
    for (const j of journeys) {
      if (j.destinationSlug) regions.set(j.destinationSlug, j.geography.destination);
    }
    // Prices are compared in one currency: the one most journeys use.
    const currencies = journeys.flatMap((j) => (j.price ? [j.price.currency] : []));
    const currency = currencies
      .sort(
        (a, b) =>
          currencies.filter((c) => c === b).length - currencies.filter((c) => c === a).length,
      )
      .at(0);
    const prices = journeys.flatMap((j) =>
      j.price && j.price.currency === currency ? [j.price.major] : [],
    );
    return {
      regions: [...regions]
        .map(([id, label]) => ({ id, label }))
        .sort((a, b) => a.label.localeCompare(b.label)),
      // Only what some journey has, so no choice leads to an empty list by itself.
      types: TOUR_TYPES.filter(([id]) => journeys.some((j) => j.tourTypes.includes(id))).map(
        ([id, label]) => ({ id, label }),
      ),
      paces: [...new Set(journeys.map((j) => j.paceLabel).filter(Boolean))]
        .sort()
        .map((p) => ({ id: p, label: p })),
      months: MONTH_NAMES.map((label, i) => ({ id: String(i + 1), label })).filter(({ id }) =>
        journeys.some((j) => j.bestMonths.includes(Number(id))),
      ),
      currency,
      priceBounds: boundsOf(prices, PRICE_STEP),
      dayBounds: boundsOf(journeys.map((j) => j.duration)),
    };
  }, [journeys]);

  const price = parseRange(filters.price, options.priceBounds);
  const days = parseRange(filters.days, options.dayBounds);
  const query = filters.q.trim().toLowerCase();

  const shown = journeys.filter(
    (j) =>
      (filters.travel !== "group" || j.isGroup) &&
      (filters.travel !== "private" || j.isPrivate) &&
      (!query || searchable(j).includes(query)) &&
      (!filters.region || j.destinationSlug === filters.region) &&
      (!filters.month || j.bestMonths.includes(Number(filters.month))) &&
      (!filters.type || j.tourTypes.includes(filters.type)) &&
      (!filters.pace || j.paceLabel === filters.pace) &&
      // A journey without a price in that currency only drops out once the price is narrowed.
      (!filters.price ||
        (j.price !== undefined &&
          j.price.currency === options.currency &&
          j.price.major >= price.min &&
          j.price.major <= price.max)) &&
      (!filters.days || (j.duration >= days.min && j.duration <= days.max)),
  );
  const active = KEYS.some((k) => filters[k]);
  const count = (
    <p aria-live="polite" className="sr-only">
      {active ? `${shown.length} of ${journeys.length} journeys` : `${journeys.length} journeys`}
    </p>
  );
  const clearButton = (
    <button
      type="button"
      onClick={() => update(NONE)}
      className="tap-target text-[0.9375rem] font-semibold text-pine underline decoration-yellow decoration-2 underline-offset-4 hover:decoration-pine"
    >
      Clear filters
    </button>
  );

  const fields = (
    <>
      <Field id="filter-q" label="Search">
        <div className="relative">
          <SearchIcon />
          <input
            id="filter-q"
            type="search"
            value={filters.q}
            onChange={(e) => set("q", e.target.value)}
            placeholder="A journey or a place"
            className={cn(fieldClass, "pl-9")}
          />
        </div>
      </Field>
      {options.regions.length > 1 && (
        <Select
          id="filter-region"
          label="Region"
          all="All regions"
          options={options.regions}
          value={filters.region}
          onChange={(v) => set("region", v)}
        />
      )}
      {options.months.length > 0 && (
        <Select
          id="filter-month"
          label="Travel month"
          all="Any month"
          options={options.months}
          value={filters.month}
          onChange={(v) => set("month", v)}
        />
      )}
      {options.types.length > 0 && (
        <Select
          id="filter-type"
          label="Type"
          all="All types"
          options={options.types}
          value={filters.type}
          onChange={(v) => set("type", v)}
        />
      )}
      {options.paces.length > 1 && (
        <Select
          id="filter-pace"
          label="Pace"
          all="Any pace"
          options={options.paces}
          value={filters.pace}
          onChange={(v) => set("pace", v)}
        />
      )}
      {options.currency && options.priceBounds.max > options.priceBounds.min && (
        <RangeSlider
          label="Price from"
          bounds={options.priceBounds}
          step={PRICE_STEP}
          value={price}
          format={(n) => formatPrice(n, options.currency!)}
          onChange={(r) => set("price", rangeValue(r, options.priceBounds))}
        />
      )}
      {options.dayBounds.max > options.dayBounds.min && (
        <RangeSlider
          label="Length"
          bounds={options.dayBounds}
          step={1}
          value={days}
          format={(n) => `${n} days`}
          short={(n) => String(n)}
          onChange={(r) => set("days", rangeValue(r, options.dayBounds))}
        />
      )}
    </>
  );
  // Filters chosen in the side panel, for the phone toggle's label.
  const panelCount = KEYS.filter((k) => k !== "travel" && filters[k]).length;

  return (
    <div className="flex flex-col gap-5">
      {/* How you travel, just above the split (owner decision, 25 December 2026). */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
        <p id="travel-label" className="text-[0.8125rem] font-semibold">
          How you travel
        </p>
        <div
          role="group"
          aria-labelledby="travel-label"
          className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        >
          {TRAVEL.map((t) => (
            <button
              key={t.label}
              type="button"
              aria-pressed={filters.travel === t.id}
              onClick={() => set("travel", t.id)}
              className={cn(
                "group/travel relative inline-flex min-h-11 shrink-0 items-center whitespace-nowrap gap-2 rounded-full border-[1.5px] pr-2 pl-3.5 text-[0.875rem] font-semibold transition-colors lg:min-h-9",
                filters.travel === t.id
                  ? "border-pine bg-pine text-white"
                  : "border-transparent bg-white text-pine shadow-[0_2px_10px_rgb(14_30_30/0.08)] hover:border-pine",
              )}
            >
              <TravelIcon
                kind={t.icon}
                className={filters.travel === t.id ? "text-yellow" : "text-pine"}
              />
              {t.label}
              <span
                className={cn(
                  "min-w-6 rounded-full px-1.5 py-0.5 text-center text-[0.75rem] font-semibold tabular-nums",
                  filters.travel === t.id ? "bg-yellow text-pine" : "bg-yellow-tint text-pine",
                )}
              >
                {journeys.filter(t.test).length}
                <span className="sr-only"> journeys</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:items-start lg:gap-8">
        {/* The other filters on the left; on phones behind a Filters button. */}
        <aside
          aria-labelledby="filter-title"
          className="lg:[@media(min-height:46rem)]:sticky lg:[@media(min-height:46rem)]:top-[calc(var(--nav-bottom)+1.5rem)]"
        >
          <button
            type="button"
            aria-expanded={panelOpen}
            aria-controls="filter-panel"
            onClick={() => setPanelOpen((o) => !o)}
            className="flex min-h-12 w-full items-center justify-between rounded-input border-[1.5px] border-cloud bg-white px-4 text-[0.9375rem] font-semibold lg:hidden"
          >
            <span className="flex items-center gap-2">
              <FunnelIcon />
              Filters{panelCount > 0 ? ` (${panelCount})` : ""}
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className={cn("size-4 transition-transform", panelOpen && "rotate-180")}
            >
              <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
          <div
            id="filter-panel"
            className={cn(
              "mt-3 flex-col gap-3 rounded-[1rem] bg-white p-4 shadow-[0_10px_28px_rgb(14_30_30/0.08)] lg:mt-0 lg:flex",
              panelOpen ? "flex" : "hidden",
            )}
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="filter-title"
                className="flex items-center gap-2 text-[1rem] leading-tight font-bold tracking-[-0.02em]"
              >
                <span className="hidden lg:inline">
                  <FunnelIcon />
                </span>
                Filter journeys
              </h2>
              {panelCount > 0 && clearButton}
            </div>
            {fields}
          </div>
        </aside>

        <div className="min-w-0">
          {/* The count is for screen readers only (owner request, 25 December 2026). */}
          {count}
          {shown.length > 0 ? (
            <JourneyGrid journeys={shown} headingAs="h2" showTravelMode showCustomise compact />
          ) : (
            <div className="flex flex-col items-start gap-4 rounded-[1.25rem] bg-white p-7 md:p-9">
              <h2 className="text-[1.5rem] leading-tight font-bold tracking-[-0.03em]">
                No journey matches all of that yet.
              </h2>
              <p className="max-w-[40em] text-body">
                Try fewer filters, or tell us what you have in mind and we will plan a journey
                around it.
              </p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                {clearButton}
                <Link
                  href={PLAN_YOUR_TRIP_HREF}
                  className="tap-target font-semibold text-pine underline decoration-yellow decoration-2 underline-offset-4 hover:decoration-pine"
                >
                  Plan your own trip
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const fieldClass =
  "min-h-11 w-full rounded-input border-[1.5px] border-cloud bg-white px-3 text-[0.9375rem] text-ink lg:min-h-9 lg:rounded-[10px] lg:text-[0.875rem] placeholder:text-dusk/70 focus:border-pine";

function Field({
  id,
  label,
  className,
  children,
}: {
  id?: string;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      {id ? (
        <label htmlFor={id} className="text-[0.8125rem] font-semibold">
          {label}
        </label>
      ) : (
        <p className="text-[0.8125rem] font-semibold">{label}</p>
      )}
      {children}
    </div>
  );
}

function Select({
  id,
  label,
  all,
  options,
  value,
  onChange,
}: {
  id: string;
  label: string;
  all: string;
  options: { id: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field id={id} label={label}>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(fieldClass, "appearance-none truncate pr-8")}
        >
          <option value="">{all}</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-ink"
        >
          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </div>
    </Field>
  );
}

/** Two thumbs on one track: the lowest and the highest value. */
function RangeSlider({
  label,
  bounds,
  step,
  value,
  format,
  short = format,
  onChange,
}: {
  label: string;
  bounds: Range;
  step: number;
  value: Range;
  format: (n: number) => string;
  short?: (n: number) => string;
  onChange: (value: Range) => void;
}) {
  const span = bounds.max - bounds.min;
  const at = (n: number) => `${((n - bounds.min) / span) * 100}%`;
  return (
    <Field
      label={`${label}: ${value.min === value.max ? format(value.max) : `${short(value.min)} – ${format(value.max)}`}`}
    >
      <div className="range-dual relative h-8">
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-cloud" />
        <div
          className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-pine"
          style={{ left: at(value.min), right: `calc(100% - ${at(value.max)})` }}
        />
        <input
          type="range"
          aria-label={`${label}, lowest`}
          aria-valuetext={format(value.min)}
          min={bounds.min}
          max={bounds.max}
          step={step}
          value={value.min}
          onChange={(e) =>
            onChange({ min: Math.min(Number(e.target.value), value.max), max: value.max })
          }
        />
        <input
          type="range"
          aria-label={`${label}, highest`}
          aria-valuetext={format(value.max)}
          min={bounds.min}
          max={bounds.max}
          step={step}
          value={value.max}
          onChange={(e) =>
            onChange({ min: value.min, max: Math.max(Number(e.target.value), value.min) })
          }
        />
      </div>
    </Field>
  );
}

/** Small line icons for How you travel: all, a group of people, and one pair. */
function TravelIcon({
  kind,
  className,
}: {
  kind: "all" | "group" | "private";
  className?: string;
}) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={cn("size-4.5 shrink-0", className)}>
      {kind === "all" && (
        <g {...common}>
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
        </g>
      )}
      {kind === "group" && (
        <g {...common}>
          <circle cx="9" cy="8.5" r="3" />
          <path d="M3.5 19c.6-3 2.8-5 5.5-5s4.9 2 5.5 5" />
          <circle cx="16.5" cy="9.5" r="2.5" />
          <path d="M15.5 14.2c2.4-.3 4.4 1.4 5 4.3" />
        </g>
      )}
      {kind === "private" && (
        <g {...common}>
          <path d="M12 20s-7-4.3-7-9.6A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.4C19 15.7 12 20 12 20z" />
        </g>
      )}
    </svg>
  );
}

function FunnelIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 text-pine">
      <path
        d="M4 5h16l-6.2 7.4V18l-3.6 2v-7.6z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-dusk"
    >
      <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16 16l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
