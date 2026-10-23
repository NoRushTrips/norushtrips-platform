import { Heading, Text, cn } from "@norush/ui";

export type QuestionItem = { question: string; answer: string };

/**
 * Questions with collapsible answers, used for every Q&A on the site. Only one answer is open at
 * a time: the details elements share a `name`, so the browser closes the others (no JavaScript;
 * browsers without support simply allow several open).
 */
export function QuestionList({
  items,
  name,
  openFirst = false,
  size = "default",
}: {
  items: QuestionItem[];
  /** Unique per list on the page; ties the answers together so only one is open. */
  name: string;
  /** Start with the first answer open. */
  openFirst?: boolean;
  /** "large" sets each question as an H3, for a section built around its questions. */
  size?: "default" | "large";
}) {
  return (
    <div className="flex flex-col border-b border-cloud">
      {items.map((item, i) => (
        <details
          key={item.question}
          name={name}
          open={openFirst && i === 0}
          className="group border-t border-cloud"
        >
          <summary
            className={cn(
              "flex cursor-pointer list-none items-start justify-between gap-6 [&::-webkit-details-marker]:hidden",
              size === "large" ? "py-7" : "py-5",
            )}
          >
            {size === "large" ? (
              <Heading size="h3" as="h3">
                {item.question}
              </Heading>
            ) : (
              <span className="text-body-lg font-medium">{item.question}</span>
            )}
            <span
              aria-hidden="true"
              className={cn(
                "flex shrink-0 items-center justify-center rounded-full border border-terracotta text-terracotta transition-transform group-open:rotate-45",
                size === "large" ? "mt-1 size-8 text-body" : "mt-0.5 size-6 text-small",
              )}
            >
              +
            </span>
          </summary>
          <Text muted className={cn("max-w-2xl", size === "large" ? "-mt-2 pb-7" : "pb-5")}>
            {item.answer}
          </Text>
        </details>
      ))}
    </div>
  );
}
