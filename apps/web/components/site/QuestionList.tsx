import { Heading, Text, cn } from "@norush/ui";

export type QuestionItem = { question: string; answer: string };

/**
 * Questions with collapsible answers, used for every Q&A on the site. Only one answer is open at
 * a time: the details elements share a `name`, so the browser closes the others (no JavaScript;
 * browsers without support simply allow several open).
 *
 * V1 (docs/05 §6, FAQ): a plain list between hairlines. On hover or keyboard focus only the
 * + circle fills pine; nothing moves. Answers are running text, in ink.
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
              "group/q flex cursor-pointer list-none items-center justify-between gap-6 [&::-webkit-details-marker]:hidden",
              size === "large" ? "py-6" : "min-h-16 py-3",
            )}
          >
            {size === "large" ? (
              <Heading size="h3" as="h3">
                {item.question}
              </Heading>
            ) : (
              <span className="text-[1.09375rem] leading-snug font-semibold tracking-[-0.02em]">
                {item.question}
              </span>
            )}
            <span
              aria-hidden="true"
              className={cn(
                "flex shrink-0 items-center justify-center rounded-full bg-mist text-pine transition-[rotate,background-color,color] duration-300 ease-out group-open:rotate-45 group-hover/q:bg-pine group-hover/q:text-white group-focus-visible/q:bg-pine group-focus-visible/q:text-white motion-reduce:transition-none",
                size === "large" ? "size-8 text-body" : "size-7 text-body",
              )}
            >
              +
            </span>
          </summary>
          <Text className={cn("max-w-2xl text-ink", size === "large" ? "-mt-1 pb-6" : "pb-5")}>
            {item.answer}
          </Text>
        </details>
      ))}
    </div>
  );
}
