import type { ReactNode } from "react";
import { cn } from "../cn";
import { Eyebrow, Heading, Text } from "./Typography";

export type SectionHeadingProps = {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  /** Optional link or button aligned to the right on wide screens. */
  action?: ReactNode;
  /** Semantic heading level for the title. */
  as?: "h1" | "h2" | "h3";
  className?: string;
};

/** Eyebrow + heading + optional intro and action: the standard opening of a page section. */
export function SectionHeading({
  eyebrow,
  title,
  intro,
  action,
  as = "h2",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-16",
        className,
      )}
    >
      <div className="flex max-w-3xl flex-col gap-4">
        {eyebrow && <Eyebrow rule>{eyebrow}</Eyebrow>}
        <Heading size="h2" as={as}>
          {title}
        </Heading>
      </div>
      {(intro || action) && (
        <div className="flex max-w-md flex-col items-start gap-5 md:pb-1.5">
          {intro && (
            <Text size="body-lg" muted>
              {intro}
            </Text>
          )}
          {action}
        </div>
      )}
    </div>
  );
}
