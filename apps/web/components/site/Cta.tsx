import Link from "next/link";
import type { ComponentProps } from "react";
import { PauseBadge, buttonClasses, planTripClasses, textLinkClasses } from "@norush/ui";
import { PLAN_YOUR_TRIP_HREF } from "./navigation";

type LinkProps = Omit<ComponentProps<typeof Link>, "href">;

/** Primary CTA: Plan Your Trip, presented as the pause button (ADR-007). */
export function PrimaryCta({ className, children = "Plan Your Trip", ...props }: LinkProps) {
  return (
    <Link href={PLAN_YOUR_TRIP_HREF} className={planTripClasses(className)} {...props}>
      <PauseBadge />
      {children}
    </Link>
  );
}

/**
 * "Get a price for your dates" (formerly Plan This Journey; owner decision, 26 October 2026): the
 * same enquiry flow with the journey preselected (blueprint §11, route B).
 * The slug travels in the URL so Phase 11 can prefill the Trip Request; the Tour is never modified.
 */
export function PlanThisJourneyCta({
  journeySlug,
  className,
  children = "Get a price for your dates",
  ...props
}: LinkProps & { journeySlug: string }) {
  return (
    <Link
      href={{ pathname: PLAN_YOUR_TRIP_HREF, query: { journey: journeySlug } }}
      className={planTripClasses(className)}
      {...props}
    >
      <PauseBadge />
      {children}
    </Link>
  );
}

/** Secondary CTA: outlined button linking within the site. */
export function SecondaryCta({ className, ...props }: ComponentProps<typeof Link>) {
  return <Link className={buttonClasses("secondary", className)} {...props} />;
}

/**
 * The hero's second action: a quiet text link beside the pause button, so the two never compete
 * (pills are reserved for Plan Your Trip). White when placed on a dark, full-screen hero.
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
