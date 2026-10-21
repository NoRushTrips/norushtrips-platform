"use client";

// Unexpected errors on a public page (e.g. the database is unreachable). Rendered inside the
// site's header and footer, with a way to retry.
import { useEffect } from "react";
import { Button } from "@norush/ui";
import { StatusPage } from "@/components/site/StatusPage";

export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <StatusPage
      eyebrow="Something went wrong"
      title="This page didn’t load properly."
      text="It’s our fault, not yours. Please try again in a moment."
      action={<Button onClick={reset}>Try again</Button>}
    />
  );
}
