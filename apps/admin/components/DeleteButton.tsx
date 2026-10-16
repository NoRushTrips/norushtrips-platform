"use client";

import { useActionState } from "react";
import type { FormState } from "@/lib/forms";

/** Deletes after the editor confirms. `run` is a server action bound to one record. */
export function DeleteButton({
  run,
  label,
  confirmText,
}: {
  run: () => Promise<FormState>;
  label: string;
  confirmText: string;
}) {
  const [state, action, pending] = useActionState<FormState>(run, {});
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(confirmText)) event.preventDefault();
      }}
      className="flex flex-col gap-1"
    >
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-button border-[1.5px] border-terracotta-deep px-4 py-2 text-small font-medium text-terracotta-deep transition-colors hover:bg-terracotta-deep hover:text-white disabled:opacity-60"
      >
        {pending ? "…" : label}
      </button>
      {state.message && !state.ok && (
        <p role="alert" className="text-small text-terracotta-deep">
          {state.message}
        </p>
      )}
    </form>
  );
}
