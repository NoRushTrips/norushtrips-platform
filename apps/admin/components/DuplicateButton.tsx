"use client";

import { useActionState } from "react";
import type { FormState } from "@/lib/forms";

/**
 * Duplicates the record it is bound to (e.g. duplicateTourAction.bind(null, id)); the action opens
 * the copy. The copy is always a draft, so nothing changes on the website.
 */
export function DuplicateButton({ run, label }: { run: () => Promise<FormState>; label: string }) {
  const [state, formAction, pending] = useActionState<FormState>(() => run(), {});
  return (
    <form action={formAction} className="flex flex-col gap-1">
      <button
        type="submit"
        disabled={pending}
        className="rounded-button border-[1.5px] border-cloud px-4 py-2 text-small font-medium text-ink transition-colors hover:border-ink disabled:opacity-60"
      >
        {pending ? "Duplicating…" : label}
      </button>
      {state.message && !state.ok && (
        <p role="alert" className="text-small text-terracotta-deep">
          {state.message}
        </p>
      )}
    </form>
  );
}
