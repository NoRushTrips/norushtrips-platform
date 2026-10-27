import { Logo, Text } from "@norush/ui";
import { AdminNav } from "@/components/AdminNav";
import { requireStaff } from "@/lib/staff";
import { signOut } from "../login/actions";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const staff = await requireStaff();
  return (
    <div className="flex min-h-screen flex-col bg-mist md:flex-row">
      <aside className="flex shrink-0 flex-col gap-8 border-b border-cloud bg-white p-5 md:w-64 md:border-r md:border-b-0">
        <div className="flex flex-col gap-1">
          <Logo />
          <Text size="meta">Admin</Text>
        </div>
        <AdminNav roles={staff.roles} />
        <div className="mt-auto flex flex-col gap-3 border-t border-cloud pt-5">
          <div className="flex flex-col">
            <span className="text-body font-medium">{staff.fullName}</span>
            <Text size="meta" as="span">
              {staff.roles.join(", ") || "No role"}
            </Text>
          </div>
          <form action={signOut}>
            <button type="submit" className="text-small text-dusk underline hover:text-ink">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-5 md:p-10">{children}</main>
    </div>
  );
}
