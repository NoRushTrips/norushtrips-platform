import type { AnchorHTMLAttributes } from "react";
import { cn } from "../cn";

/** Text link styles: Ink text on a Terracotta underline. */
export function textLinkClasses(className?: string): string {
  return cn(
    "text-ink border-b-2 border-terracotta pb-0.5 transition-colors hover:border-ink",
    className,
  );
}

export type TextLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

export function TextLink({ className, ...props }: TextLinkProps) {
  return <a className={textLinkClasses(className)} {...props} />;
}
