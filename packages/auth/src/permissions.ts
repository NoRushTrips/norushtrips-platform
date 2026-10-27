// Roles and application permissions (blueprint §17, ADR-012). The database enforces the same rules
// through Row Level Security; these mirror them so the admin UI can show the right actions.
import type { Database } from "@norush/database";

export type StaffRole = Database["public"]["Enums"]["staff_role"];

export const STAFF_ROLES: readonly StaffRole[] = [
  "ADMIN",
  "CONTENT",
  "SALES",
  "TRIP_DESIGNER",
  "OPERATIONS",
  "FINANCE",
];

export type Permission =
  | "content.edit"
  | "content.publish"
  | "departures.manage"
  /** Business identity: contact, social, local SEO (owner request, 27 October 2026). */
  | "settings.manage";

const GRANTS: Record<Permission, readonly StaffRole[]> = {
  "content.edit": ["ADMIN", "CONTENT"],
  "content.publish": ["ADMIN"],
  "departures.manage": ["ADMIN", "CONTENT", "OPERATIONS"],
  "settings.manage": ["ADMIN"],
};

export function can(roles: readonly StaffRole[], permission: Permission): boolean {
  return GRANTS[permission].some((role) => roles.includes(role));
}
