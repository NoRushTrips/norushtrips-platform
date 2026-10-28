import { Heading, Text, cn } from "@norush/ui";

export type QuestionItem = { question: string; answer: string };

/**
 * Questions with collapsible answers, used for every Q&A on the site. Only one answer is open at
 * a time: the details elements share a `name`, so the browser closes the others (no JavaScript;
 * browsers without support simply allow several open).
 *
 * Every question answers hover and keyboard focus (owner decision, 28 October 2026): a terracotta
 * line draws across the top of the question, the question eases right and warms to Terracotta,
 * and the + fills. Reduced-motion visitors get the colour changes without the movement.
 */
const questionHover =
  "transition-[color,translate] duration-300 ease-out group-hover/q:translate-x-1 group-hover/q:text-terracotta group-focus-visible/q:translate-x-1 group-focus-visible/q:text-terracotta motion-reduce:translate-x-0 motion-reduce:transition-none";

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
              "group/q relative flex cursor-pointer list-none items-start justify-between gap-6 [&::-webkit-details-marker]:hidden",
              size === "large" ? "py-7" : "py-5",
            )}
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 -top-px h-0.5 origin-left scale-x-0 bg-terracotta transition-transform duration-500 ease-out group-hover/q:scale-x-100 group-focus-visible/q:scale-x-100 motion-reduce:transition-none"
            />
            {size === "large" ? (
              <Heading size="h3" as="h3" className={questionHover}>
                {item.question}
              </Heading>
            ) : (
              <span className={cn("text-body-lg font-medium", questionHover)}>{item.question}</span>
            )}
            <span
              aria-hidden="true"
              className={cn(
                "flex shrink-0 items-center justify-center rounded-full border border-terracotta text-terracotta transition-[rotate,background-color,color] duration-300 ease-out group-open:rotate-45 group-hover/q:bg-terracotta group-hover/q:text-white group-focus-visible/q:bg-terracotta group-focus-visible/q:text-white",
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
