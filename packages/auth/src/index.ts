// @norush/auth — Supabase Auth sessions, staff roles and application permissions (ADR-012).
export { STAFF_ROLES, can } from "./permissions";
export type { Permission, StaffRole } from "./permissions";
export { createSessionClient } from "./session";
export type { SessionClientConfig } from "./session";
export { getCurrentStaff } from "./staff";
export type { CurrentStaff } from "./staff";
