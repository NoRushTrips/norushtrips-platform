"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Opens or closes every collapsible day in a list (the <details> inside `targetId`). The label
 * follows the list: "Open all days" until every day is open. It renders only in the browser; without
 * JavaScript each day still opens on its own.
 */
export function ExpandAll({ targetId }: { targetId: string }) {
  const days = useCallback(
    () => [...(document.getElementById(targetId)?.querySelectorAll("details") ?? [])],
    [targetId],
  );
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = document.getElementById(targetId);
      // "toggle" does not bubble; listen in the capture phase to hear every day.
      list?.addEventListener("toggle", onChange, true);
      return () => list?.removeEventListener("toggle", onChange, true);
    },
    [targetId],
  );
  // null on the server: nothing is rendered until the page runs in the browser.
  const allOpen = useSyncExternalStore(
    subscribe,
    () => days().every((d) => d.open),
    () => null,
  );

  if (allOpen === null) return null;
  return (
    <button
      type="button"
      aria-controls={targetId}
      onClick={() => days().forEach((d) => (d.open = !allOpen))}
      className="inline-flex min-h-10 items-center self-end rounded-full bg-mist px-4 text-[0.875rem] font-semibold text-ink transition-colors hover:bg-cloud"
    >
      {allOpen ? "Close all days" : "Open all days"}
    </button>
  );
}
