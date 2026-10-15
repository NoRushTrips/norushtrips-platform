import { Heading, Text } from "@norush/ui";

export type NumberedPoint = { title: string; text: string };

/** Numbered principles in a row (1 / 2 / 4 columns) with an Ink top rule. */
export function NumberedPoints({ points }: { points: NumberedPoint[] }) {
  return (
    <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
      {points.map((p, i) => (
        <li key={p.title} className="flex flex-col gap-3 border-t border-ink pt-5">
          <span className="text-small font-medium text-terracotta-deep">
            {String(i + 1).padStart(2, "0")}
          </span>
          <Heading size="h3" as="h3">
            {p.title}
          </Heading>
          <Text muted>{p.text}</Text>
        </li>
      ))}
    </ol>
  );
}
