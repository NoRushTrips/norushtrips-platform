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

/** The play symbol ▶, shown when the pause button is hovered: pause turns into "go". Decorative. */
export function PlayIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 22 24" aria-hidden="true" className={cn("h-3.5 w-3", className)}>
      <path
        d="M4 2.3c0-1.4 1.5-2.2 2.6-1.4l13.6 9.7c1 .7 1 2.2 0 2.8L6.6 23.1C5.5 23.9 4 23.1 4 21.7z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Pill styles for the pause-button CTA, for use on a Next.js <Link>. Pair with <PauseBadge />.
 * The `group/plan` class lets the badge react when the whole pill is hovered or focused.
 */
export function planTripClasses(className?: string): string {
  return cn(
    "group/plan inline-flex items-center gap-2.5 rounded-full border-[1.5px] border-ink bg-white py-1.5 pr-5 pl-1.5 " +
      "text-body font-medium text-ink transition-colors hover:bg-mist",
    className,
  );
}

const swap =
  "absolute transition-[opacity,scale] duration-300 ease-out motion-reduce:transition-none";

/**
 * The Ink circle holding the Terracotta pause symbol. On hover or keyboard focus of the pill, the
 * pause eases into a play symbol (owner decision, 22 October 2026).
 */
export function PauseBadge() {
  return (
    <span className="relative flex size-9 shrink-0 items-center justify-center rounded-full bg-ink text-terracotta">
      <PauseIcon
        className={cn(
          swap,
          "group-hover/plan:scale-50 group-hover/plan:opacity-0 group-focus-visible/plan:scale-50 group-focus-visible/plan:opacity-0",
        )}
      />
      <PlayIcon
        className={cn(
          swap,
          "translate-x-px scale-50 opacity-0 group-hover/plan:scale-100 group-hover/plan:opacity-100 group-focus-visible/plan:scale-100 group-focus-visible/plan:opacity-100",
        )}
      />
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
