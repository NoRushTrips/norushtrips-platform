// Launch navigation (blueprint §05). No Journal; hotels are not a top-level item.

export type NavLink = { label: string; href: string };
export type NavItem = NavLink & { children?: NavLink[] };

export const PLAN_YOUR_TRIP_HREF = "/plan-your-trip";

export const mainNav: NavItem[] = [
  { label: "Destinations", href: "/destinations" },
  { label: "Journeys", href: "/journeys" },
  {
    label: "Ways to Travel",
    href: "/ways-to-travel",
    children: [
      { label: "Family Journeys", href: "/ways-to-travel/family" },
      { label: "Couples & Celebrations", href: "/ways-to-travel/couples-celebrations" },
    ],
  },
  { label: "About", href: "/about" },
];

/** True when `pathname` is `href` or one of its sub-pages. */
export function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * "Customise for your group" (owner decision, 25 December 2026): Plan your trip with the journey
 * chosen and the enquiry marked as a customisation.
 */
export const customiseHref = (slug: string) => ({
  pathname: PLAN_YOUR_TRIP_HREF,
  query: { journey: slug, customise: "1" },
});
