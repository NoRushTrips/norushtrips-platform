"use client";

import { useTransition, type FormEvent } from "react";

/**
 * Submits a form to a server action without React's automatic form reset, so typed values stay
 * in place when validation fails. Use as the form's onSubmit.
 */
export function useSubmitWithoutReset(formAction: (formData: FormData) => void) {
  const [, startTransition] = useTransition();
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  };
}
