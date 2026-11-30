import Link from "next/link";
import type { ComponentProps } from "react";
import { buttonClasses, cn, textLinkClasses } from "@norush/ui";
import { PLAN_YOUR_TRIP_HREF } from "./navigation";

type LinkProps = Omit<ComponentProps<typeof Link>, "href">;

/** Primary CTA (docs/05 §2, §6): "Plan your trip", a yellow pill. */
export function PrimaryCta({ className, children = "Plan your trip", ...props }: LinkProps) {
  return (
    <Link href={PLAN_YOUR_TRIP_HREF} className={buttonClasses("primary", className)} {...props}>
      {children}
    </Link>
  );
}

/**
 * The navigation bar's own "Plan your trip": the same yellow pill, smaller, so it sits on the bar's
 * line of text.
 */
export function HeaderCta({ className, children = "Plan your trip", ...props }: LinkProps) {
  return (
    <Link
      href={PLAN_YOUR_TRIP_HREF}
      className={cn(
        // Desktop only: on smaller screens the menu carries "Plan your trip".
        "hidden min-h-9 items-center justify-center rounded-full bg-action px-4 text-[0.875rem] font-semibold whitespace-nowrap text-action-ink transition-colors hover:bg-action-hover hover:text-action-hover-ink lg:inline-flex",
        className,
      )}
      {...props}
    >
      {children}
    </Link>
  );
}

/**
 * "Plan this trip" on a journey page (docs/05 §2): the same enquiry flow with the journey
 * preselected (blueprint §11, route B). The slug travels in the URL so the Trip Request is
 * prefilled; the Tour is never modified.
 */
export function PlanThisJourneyCta({
  journeySlug,
  className,
  children = "Plan this trip",
  ...props
}: LinkProps & { journeySlug: string }) {
  return (
    <Link
      href={{ pathname: PLAN_YOUR_TRIP_HREF, query: { journey: journeySlug } }}
      className={buttonClasses("primary", className)}
      {...props}
    >
      {children}
    </Link>
  );
}

/** Secondary CTA: outlined button linking within the site. */
export function SecondaryCta({ className, ...props }: ComponentProps<typeof Link>) {
  return <Link className={buttonClasses("secondary", className)} {...props} />;
}

/**
 * The hero's second action: a quiet text link beside the primary pill, so the two never compete.
 * White when placed on a dark, full-screen hero.
 */
export function HeroTextCta({ className, children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={textLinkClasses(
        `tap-target inline-flex items-center gap-2 text-body font-medium in-data-[tone=dark]:text-white in-data-[tone=dark]:hover:border-white ${className ?? ""}`,
      )}
      {...props}
    >
      {children}
      <span aria-hidden="true">→</span>
    </Link>
  );
}
