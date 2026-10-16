import type { Metadata } from "next";
import { Eyebrow, Heading, Text } from "@norush/ui";
import { requireStaff } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";

export const metadata: Metadata = { title: "Dashboard" };

const STATUSES = ["draft", "review", "published", "archived"] as const;

async function countByStatus(table: "tours" | "destinations") {
  const db = await staffDb();
  const { data, error } = await db.from(table).select("publish_status");
  if (error) throw new Error(`Loading ${table} failed: ${error.message}`);
  return STATUSES.map((status) => ({
    status,
    count: data.filter((row) => row.publish_status === status).length,
  }));
}

export default async function DashboardPage() {
  const staff = await requireStaff();
  const [tours, destinations] = await Promise.all([
    countByStatus("tours"),
    countByStatus("destinations"),
  ]);

  return (
    <div className="flex max-w-5xl flex-col gap-10">
      <div className="flex flex-col gap-2">
        <Eyebrow rule>Dashboard</Eyebrow>
        <Heading size="h2" as="h1">
          Welcome, {staff.fullName.split(" ")[0]}
        </Heading>
        <Text muted>Content at a glance. Only published content appears on the website.</Text>
      </div>
      {[
        { title: "Tours", rows: tours },
        { title: "Destinations", rows: destinations },
      ].map((group) => (
        <section key={group.title} className="flex flex-col gap-4">
          <h2 className="text-h3">{group.title}</h2>
          <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {group.rows.map(({ status, count }) => (
              <div
                key={status}
                className="flex flex-col gap-1 rounded-card border border-cloud bg-white p-5"
              >
                <dt className="text-small font-medium tracking-[0.16em] text-dusk uppercase">
                  {status}
                </dt>
                <dd className="text-h2 font-light">{count}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
