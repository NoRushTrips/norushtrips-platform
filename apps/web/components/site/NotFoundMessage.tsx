import { StatusPage } from "./StatusPage";

export function NotFoundMessage() {
  return (
    <StatusPage
      eyebrow="Page not found"
      title="We couldn’t find that page."
      text="It may have moved, or the address may be mistyped. These are good places to start instead."
    />
  );
}
