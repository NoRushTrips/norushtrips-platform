import Link from "next/link";
import type { ComponentProps } from "react";
import { PauseBadge, buttonClasses, planTripClasses } from "@norush/ui";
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
 * Plan This Journey: the same enquiry flow with the journey preselected (blueprint §11, route B).
 * The slug travels in the URL so Phase 11 can prefill the Trip Request; the Tour is never modified.
 */
export function PlanThisJourneyCta({
  journeySlug,
  className,
  children = "Plan This Journey",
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
