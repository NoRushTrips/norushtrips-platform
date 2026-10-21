import { Text } from "@norush/ui";
import { PrimaryCta } from "./Cta";

/** Shown where a list has nothing to show yet; always offers Plan Your Trip as the next step. */
export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-card border border-cloud bg-white p-8">
      <Text size="body-lg">{title}</Text>
      <Text muted>{text}</Text>
      <PrimaryCta />
    </div>
  );
}
