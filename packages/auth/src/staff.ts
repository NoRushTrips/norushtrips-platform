import type { NoRushClient } from "@norush/database";
import type { StaffRole } from "./permissions";

export type CurrentStaff = {
  userId: string;
  email: string;
  fullName: string;
  roles: StaffRole[];
};

/**
 * The signed-in staff member, or null when nobody is signed in or the account is not an active
 * staff profile. Verifies the session with Supabase Auth (getUser), not only the cookie.
 */
export async function getCurrentStaff(client: NoRushClient): Promise<CurrentStaff | null> {
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) return null;

  const { data: profile } = await client
    .from("staff_profiles")
    .select("full_name, is_active, staff_roles(role)")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile || !profile.is_active) return null;

  return {
    userId: user.id,
    email: user.email ?? "",
    fullName: profile.full_name,
    roles: profile.staff_roles.map((r) => r.role),
  };
}
