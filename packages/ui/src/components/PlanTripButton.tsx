import type { AnchorHTMLAttributes } from "react";
import { cn } from "../cn";

/** The pause symbol ‖ — the brand's supporting motif. Decorative. */
export function PauseIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 22 24" aria-hidden="true" className={cn("h-3.5 w-3", className)}>
      <rect x="0" y="0" width="7" height="24" rx="3.5" fill="currentColor" />
      <rect x="15" y="0" width="7" height="24" rx="3.5" fill="currentColor" />
    </svg>
  );
}

/** Pill styles for the pause-button CTA, for use on a Next.js <Link>. Pair with <PauseBadge />. */
export function planTripClasses(className?: string): string {
  return cn(
    "inline-flex items-center gap-2.5 rounded-full border-[1.5px] border-ink bg-white py-1.5 pr-5 pl-1.5 " +
      "text-body font-medium text-ink transition-colors hover:bg-mist",
    className,
  );
}

/** The Ink circle holding the Terracotta pause symbol. */
export function PauseBadge() {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ink text-terracotta">
      <PauseIcon />
    </span>
  );
}

export type PlanTripButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
};

/**
 * Primary CTA: “Plan Your Trip” presented as the pause button (ADR-007).
 * Reserved for Plan Your Trip so it stays distinctive.
 */
export function PlanTripButton({
  className,
  children = "Plan Your Trip",
  ...props
}: PlanTripButtonProps) {
  return (
    <a className={planTripClasses(className)} {...props}>
      <PauseBadge />
      {children}
    </a>
  );
}
