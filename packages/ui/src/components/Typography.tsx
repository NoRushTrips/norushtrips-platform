import type { ElementType, HTMLAttributes, Ref } from "react";
import { cn } from "../cn";

export type HeadingSize = "display" | "h1" | "h2" | "h3";

// Light for display and H1, Regular for H2 and H3 (brand system §07).
const headingSizes: Record<HeadingSize, string> = {
  display: "text-display font-light",
  h1: "text-h1 font-light",
  h2: "text-h2 font-normal",
  h3: "text-h3 font-normal",
};

const defaultTag: Record<HeadingSize, ElementType> = {
  display: "h1",
  h1: "h1",
  h2: "h2",
  h3: "h3",
};

export type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  size?: HeadingSize;
  /** Semantic element, when it differs from the visual size. */
  as?: ElementType;
  /** e.g. to move focus to the heading (React 19 passes ref as a prop). */
  ref?: Ref<HTMLHeadingElement>;
};

export function Heading({ size = "h2", as, className, ...props }: HeadingProps) {
  const Tag = as ?? defaultTag[size];
  // Colour is inherited (Ink on light sections, White on Ink sections).
  return <Tag className={cn(headingSizes[size], className)} {...props} />;
}

export type TextSize = "body-lg" | "body" | "small" | "meta";

const textSizes: Record<TextSize, string> = {
  "body-lg": "text-body-lg",
  body: "text-body",
  small: "text-small",
  // Metadata: destination, nights, dates.
  meta: "text-small text-dusk",
};

export type TextProps = HTMLAttributes<HTMLElement> & {
  size?: TextSize;
  /** Secondary text in Dusk. */
  muted?: boolean;
  as?: ElementType;
};

export function Text({ size = "body", muted, as: Tag = "p", className, ...props }: TextProps) {
  return <Tag className={cn(textSizes[size], muted && "text-dusk", className)} {...props} />;
}

export type EyebrowProps = HTMLAttributes<HTMLElement> & {
  /** Short Terracotta rule before the label. */
  rule?: boolean;
  as?: ElementType;
};

/** Small uppercase label above a heading. */
export function Eyebrow({ rule, as: Tag = "p", className, children, ...props }: EyebrowProps) {
  return (
    <Tag
      className={cn("flex items-center gap-3 text-eyebrow font-medium uppercase", className)}
      {...props}
    >
      {rule && <span aria-hidden="true" className="h-[1.5px] w-7 bg-terracotta" />}
      {children}
    </Tag>
  );
}
