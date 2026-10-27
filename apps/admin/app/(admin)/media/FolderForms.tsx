"use client";

import { useActionState, useState } from "react";
import { MAX_FOLDER_NAME } from "@norush/domain";
import { Button, buttonClasses } from "@norush/ui";
import type { FormState } from "@/lib/forms";
import { createFolderAction, renameFolderAction } from "./actions";

/** "New folder" opens a one-field form; the folder is created inside the folder being viewed. */
export function NewFolderForm({ parentId }: { parentId: string | null }) {
  return (
    <InlineFolderForm
      openLabel="New folder"
      submitLabel="Create"
      action={createFolderAction}
      hidden={{ parentId: parentId ?? "" }}
    />
  );
}

export function RenameFolderForm({ id, name }: { id: string; name: string }) {
  return (
    <InlineFolderForm
      openLabel="Rename"
      submitLabel="Save"
      action={renameFolderAction.bind(null, id)}
      defaultName={name}
    />
  );
}

function InlineFolderForm({
  openLabel,
  submitLabel,
  action,
  hidden = {},
  defaultName = "",
}: {
  openLabel: string;
  submitLabel: string;
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  hidden?: Record<string, string>;
  defaultName?: string;
}) {
  const [state, run, pending] = useActionState<FormState, FormData>(action, {});
  const [open, setOpen] = useState(false);

  // Close after a successful save (adjusted while rendering, when the result changes).
  const [seen, setSeen] = useState(state);
  if (state !== seen) {
    setSeen(state);
    if (state.ok) setOpen(false);
  }

  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={buttonClasses("secondary", "px-4 py-2.5 text-small")}
      >
        {openLabel}
      </button>
    );

  const error = state.errors?.name ?? (state.ok ? undefined : state.message);
  return (
    <form action={run} className="flex flex-wrap items-start gap-2">
      {Object.entries(hidden).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <div className="flex flex-col gap-1">
        <label className="sr-only" htmlFor={`folder-${openLabel}`}>
          Folder name
        </label>
        <input
          id={`folder-${openLabel}`}
          name="name"
          defaultValue={defaultName}
          maxLength={MAX_FOLDER_NAME}
          required
          autoFocus
          placeholder="Folder name"
          aria-invalid={error ? true : undefined}
          onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
          className="h-11 w-60 rounded-input border border-cloud bg-white px-3 text-body"
        />
        {error && <p className="text-small text-terracotta-deep">{error}</p>}
      </div>
      <Button type="submit" disabled={pending} className="px-4 py-3 text-small">
        {pending ? "…" : submitLabel}
      </Button>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="h-11 px-2 text-small text-dusk hover:text-ink"
      >
        Cancel
      </button>
    </form>
  );
}
