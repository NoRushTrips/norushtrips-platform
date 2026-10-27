"use client";

import { useSearchParams } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import type { FieldErrors } from "@norush/domain";
import { cn } from "@norush/ui";

/**
 * A long edit form split into tabs. Every tab stays mounted (inactive ones are only hidden), so
 * switching tabs never loses typing and one Save still submits every field together.
 * - The open tab is kept in the address (?tab=…), so reloading or sharing a link keeps it.
 * - A tab with a validation error shows a dot; after a failed save the first such tab opens.
 * - Arrow keys, Home and End move between tabs (WAI-ARIA tabs pattern).
 */
export type FormTab = {
  id: string;
  label: string;
  /** Field names on this tab; an error on "route" also matches "route.0.place". */
  fields?: string[];
};

type TabsState = {
  tabs: FormTab[];
  errors: FieldErrors;
  active: string;
  open: (id: string) => void;
  base: string;
};

const TabsContext = createContext<TabsState | null>(null);

function useTabs(): TabsState {
  const tabs = useContext(TabsContext);
  if (!tabs) throw new Error("Tab parts must be inside <FormTabs>.");
  return tabs;
}

const hasError = (tab: FormTab, errors: FieldErrors) =>
  Object.keys(errors).some((key) =>
    (tab.fields ?? []).some((field) => key === field || key.startsWith(`${field}.`)),
  );

export function FormTabs({
  tabs,
  errors,
  children,
}: {
  tabs: FormTab[];
  errors: FieldErrors;
  children: ReactNode;
}) {
  const base = useId();
  const requested = useSearchParams().get("tab");
  const [active, setActive] = useState(
    tabs.some((t) => t.id === requested) ? (requested as string) : tabs[0]!.id,
  );

  // After a failed save, open the first tab with an error unless the open tab has one too.
  // (Adjusting state while rendering, when the errors change, avoids an extra effect pass.)
  const [seenErrors, setSeenErrors] = useState(errors);
  if (errors !== seenErrors) {
    setSeenErrors(errors);
    const current = tabs.find((t) => t.id === active);
    const first = tabs.find((t) => hasError(t, errors));
    if (first && !(current && hasError(current, errors))) setActive(first.id);
  }

  // Keep the open tab in the address without a navigation.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("tab") === active) return;
    url.searchParams.set("tab", active);
    window.history.replaceState(window.history.state, "", url);
  }, [active]);

  return (
    <TabsContext.Provider value={{ tabs, errors, active, open: setActive, base }}>
      {children}
    </TabsContext.Provider>
  );
}

/** The row of tabs; it stays at the top of the screen while the panel scrolls. */
export function FormTabList({ label }: { label: string }) {
  const { tabs, errors, active, open, base } = useTabs();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const i = tabs.findIndex((t) => t.id === active);
    const next =
      event.key === "ArrowRight"
        ? (i + 1) % tabs.length
        : event.key === "ArrowLeft"
          ? (i - 1 + tabs.length) % tabs.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? tabs.length - 1
              : -1;
    if (next < 0) return;
    event.preventDefault();
    open(tabs[next]!.id);
    refs.current[next]?.focus();
  }

  return (
    <div className="sticky top-0 z-20 -mx-5 border-b border-cloud bg-mist/95 px-5 backdrop-blur md:-mx-10 md:px-10">
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="flex gap-1 overflow-x-auto"
      >
        {tabs.map((tab, i) => {
          const selected = tab.id === active;
          const invalid = hasError(tab, errors);
          return (
            <button
              key={tab.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              id={`${base}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${base}-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => open(tab.id)}
              className={cn(
                "flex shrink-0 items-center gap-2 border-b-2 px-3 py-3.5 text-body whitespace-nowrap transition-colors",
                selected
                  ? "border-terracotta font-medium text-ink"
                  : "border-transparent text-dusk hover:text-ink",
              )}
            >
              {tab.label}
              {invalid && (
                <>
                  <span aria-hidden="true" className="size-2 rounded-full bg-terracotta-deep" />
                  <span className="sr-only">(has errors)</span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * One tab's panel. If the browser's own form check finds an empty required field on a hidden
 * tab, that tab opens first so the browser can point at the field.
 */
export function FormTabPanel({ id, children }: { id: string; children: ReactNode }) {
  const { active, open, base } = useTabs();
  return (
    <div
      role="tabpanel"
      id={`${base}-panel-${id}`}
      aria-labelledby={`${base}-tab-${id}`}
      hidden={active !== id}
      onInvalidCapture={() => {
        if (active !== id) flushSync(() => open(id));
      }}
      className="flex flex-col gap-6"
    >
      {children}
    </div>
  );
}

/** Extra content shown with a tab but outside the form, e.g. a list with its own actions. */
export function FormTabExtra({ id, children }: { id: string; children: ReactNode }) {
  const { active } = useTabs();
  return <div hidden={active !== id}>{children}</div>;
}
