import type { ElementType, HTMLAttributes } from "react";
import { cn } from "../cn";

export type ContainerProps = HTMLAttributes<HTMLElement> & { as?: ElementType };

/** Page-width wrapper with responsive side gutters. */
export function Container({ as: Tag = "div", className, ...props }: ContainerProps) {
  return (
    <Tag className={cn("mx-auto w-full max-w-page px-5 md:px-8 lg:px-16", className)} {...props} />
  );
}

export type SectionTone = "mist" | "white" | "ink";

const tones: Record<SectionTone, string> = {
  mist: "bg-mist text-ink",
  white: "bg-white text-ink",
  ink: "bg-ink text-white",
};

export type SectionProps = HTMLAttributes<HTMLElement> & { tone?: SectionTone };

/** A page section with the standard vertical rhythm. */
export function Section({ tone = "mist", className, ...props }: SectionProps) {
  return <section className={cn("section-y", tones[tone], className)} {...props} />;
}

export type DividerProps = HTMLAttributes<HTMLHRElement>;

export function Divider({ className, ...props }: DividerProps) {
  return <hr className={cn("border-0 border-t border-cloud", className)} {...props} />;
}

export type AspectRatio = "landscape" | "classic" | "square" | "portrait";

const ratios: Record<AspectRatio, string> = {
  landscape: "aspect-video",
  classic: "aspect-[4/3]",
  square: "aspect-square",
  portrait: "aspect-[3/4]",
};

export type AspectFrameProps = HTMLAttributes<HTMLDivElement> & { ratio?: AspectRatio };

/** Fixed-ratio image frame with card corners. Children (e.g. an image) should fill it. */
export function AspectFrame({ ratio = "classic", className, ...props }: AspectFrameProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-card bg-cloud [&>img]:size-full [&>img]:object-cover",
        ratios[ratio],
        className,
      )}
      {...props}
    />
  );
}
