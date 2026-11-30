"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
// Permissions only (browser-safe): not the server session helpers.
import { can, type Permission, type StaffRole } from "@norush/auth/permissions";
import { cn } from "@norush/ui";

export type NavItem = {
  label: string;
  href: string;
  ready: boolean;
  /** Shown only to staff with this permission. */
  permission?: Permission;
};

/** Admin modules (blueprint §18). Content modules arrive in Phase 10; the rest in later phases. */
export const ADMIN_NAV: NavItem[] = [
  { label: "Dashboard", href: "/", ready: true },
  { label: "Homepage", href: "/homepage", ready: true },
  { label: "Tours", href: "/tours", ready: true },
  { label: "Destinations", href: "/destinations", ready: true },
  { label: "Experiences", href: "/experiences", ready: true },
  { label: "Accommodations", href: "/accommodations", ready: true },
  { label: "Stories", href: "/stories", ready: true },
  { label: "Media", href: "/media", ready: true },
  { label: "Departures", href: "/departures", ready: true },
  { label: "Business identity", href: "/business", ready: true, permission: "settings.manage" },
];

export function AdminNav({
  roles,
  items = ADMIN_NAV,
}: {
  roles: readonly StaffRole[];
  items?: NavItem[];
}) {
  const pathname = usePathname();
  const visible = items.filter((item) => !item.permission || can(roles, item.permission));
  return (
    <nav aria-label="Admin">
      <ul className="flex flex-col gap-0.5">
        {visible.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              {item.ready ? (
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2.5 rounded-input px-3 py-2.5 text-body transition-colors",
                    active ? "bg-ink text-white" : "text-ink hover:bg-mist",
                  )}
                >
                  {item.label}
                </Link>
              ) : (
                <span className="flex items-center justify-between rounded-input px-3 py-2.5 text-body text-dusk">
                  {item.label}
                  <span className="text-small">Soon</span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
