import type { ElementType, HTMLAttributes, Ref } from "react";
import { cn } from "../cn";

export type HeadingSize = "display" | "h1" | "h2" | "h3";

// Weights come from the heading tokens (tokens.css): Light display and H1, Regular H2 and H3 in
// the admin; bold on the V1 website.
const headingSizes: Record<HeadingSize, string> = {
  display: "text-display font-headline",
  h1: "text-h1 font-headline",
  h2: "text-h2 font-title",
  h3: "text-h3 font-title",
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

export type EyebrowTone = "accent" | "muted" | "inverse" | "on-image";

// Accent is Terracotta Deep, the shade that passes WCAG AA as small text on Mist and White.
// On Ink, Terracotta does not reach AA at this size, so inverse labels use Cloud.
const eyebrowTones: Record<EyebrowTone, string> = {
  accent: "text-terracotta-deep",
  muted: "text-dusk",
  inverse: "text-cloud",
  "on-image": "text-white/90",
};

export type EyebrowProps = HTMLAttributes<HTMLElement> & {
  /** Colour by surface: accent on Mist/White (default), inverse on Ink, on-image over photos. */
  tone?: EyebrowTone;
  as?: ElementType;
};

/** Short Title Case label above a heading (brand system §07): no rule or shape before it. */
export function Eyebrow({ tone = "accent", as: Tag = "p", className, ...props }: EyebrowProps) {
  return (
    <Tag className={cn("text-eyebrow font-medium", eyebrowTones[tone], className)} {...props} />
  );
}
