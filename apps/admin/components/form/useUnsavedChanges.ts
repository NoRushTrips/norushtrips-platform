"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormState } from "@/lib/forms";

/**
 * Tracks edits since the last successful save. Attach formRef to the form: any input or change
 * event inside it marks it dirty, including those that pickers dispatch on their hidden inputs.
 * While there are unsaved edits, closing or reloading the tab asks for confirmation. (Links inside
 * the admin navigate without that prompt.)
 */
export function useUnsavedChanges(state: FormState) {
  const [dirty, setDirty] = useState(false);

  // A successful save clears the flag (adjusted while rendering, when the state changes).
  const [seenState, setSeenState] = useState(state);
  if (state !== seenState) {
    setSeenState(state);
    if (state.ok) setDirty(false);
  }

  const formRef = useCallback((form: HTMLFormElement | null) => {
    if (!form) return;
    // Typing in a dialog (e.g. the media picker's search) is not an edit to the form.
    // Deferred: re-rendering in the middle of the event would undo the first keystroke in a
    // controlled field (RowsEditor rows) before React has stored it.
    const mark = (event: Event) => {
      if (!(event.target instanceof Element && event.target.closest("dialog"))) {
        setTimeout(() => setDirty(true));
      }
    };
    form.addEventListener("input", mark);
    form.addEventListener("change", mark);
    return () => {
      form.removeEventListener("input", mark);
      form.removeEventListener("change", mark);
    };
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  return { dirty, formRef };
}
