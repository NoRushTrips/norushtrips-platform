import { cache } from "react";
import { redirect } from "next/navigation";
import { can, getCurrentStaff, type CurrentStaff, type Permission } from "@norush/auth";
import { staffDb } from "./supabase";

/** The signed-in staff member for this request, or null. */
export const currentStaff = cache(async (): Promise<CurrentStaff | null> =>
  getCurrentStaff(await staffDb()),
);

/** The signed-in staff member; sends everyone else to /login. */
export async function requireStaff(): Promise<CurrentStaff> {
  const staff = await currentStaff();
  if (!staff) redirect("/login");
  return staff;
}

/** Throws if the signed-in staff member lacks a permission (use in server actions). */
export async function requirePermission(permission: Permission): Promise<CurrentStaff> {
  const staff = await requireStaff();
  if (!can(staff.roles, permission)) {
    throw new Error("You do not have permission to do that.");
  }
  return staff;
}
