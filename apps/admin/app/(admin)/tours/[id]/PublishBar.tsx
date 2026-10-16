"use client";

import { useActionState } from "react";
import { PUBLISH_ACTIONS, type PublishAction } from "@norush/domain";
import { cn } from "@norush/ui";
import type { FormState } from "@/lib/tours";
import { publishActionAction } from "../actions";

function ActionButton({ tourId, action }: { tourId: string; action: PublishAction }) {
  const [state, formAction, pending] = useActionState<FormState>(
    publishActionAction.bind(null, tourId, action),
    {},
  );
  const rule = PUBLISH_ACTIONS[action];
  const primary = action === "publish" || action === "submitForReview";
  return (
    <form action={formAction} className="flex flex-col gap-1">
      <button
        type="submit"
        disabled={pending}
        className={cn(
          "rounded-button px-4 py-2 text-small font-medium transition-colors disabled:opacity-60",
          primary
            ? "bg-ink text-white hover:bg-ink/90"
            : "border-[1.5px] border-ink text-ink hover:bg-ink hover:text-white",
        )}
      >
        {pending ? "…" : rule.label}
      </button>
      {state.message && !state.ok && (
        <p role="alert" className="text-small text-terracotta-deep">
          {state.message}
        </p>
      )}
    </form>
  );
}

export function PublishBar({ tourId, actions }: { tourId: string; actions: PublishAction[] }) {
  if (actions.length === 0) return null;
  return (
    <div className="flex flex-wrap items-start gap-3">
      {actions.map((action) => (
        <ActionButton key={action} tourId={tourId} action={action} />
      ))}
    </div>
  );
}
