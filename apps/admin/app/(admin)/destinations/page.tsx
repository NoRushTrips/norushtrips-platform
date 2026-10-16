import type { Metadata } from "next";
import Link from "next/link";
import { can } from "@norush/auth";
import { listDestinationsForAdmin } from "@norush/database";
import { Eyebrow, Heading, Text, buttonClasses } from "@norush/ui";
import { StatusBadge } from "@/components/StatusBadge";
import { requireStaff } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";

export const metadata: Metadata = { title: "Destinations" };

const updated = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export default async function DestinationsPage() {
  const staff = await requireStaff();
  const destinations = await listDestinationsForAdmin(await staffDb());

  return (
    <div className="flex max-w-6xl flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Eyebrow rule>Content</Eyebrow>
          <Heading size="h2" as="h1">
            Destinations
          </Heading>
          <Text muted>
            Only published destinations are public. A destination gets its own page once its
            introduction is written; until then it appears as a card only.
          </Text>
        </div>
        {can(staff.roles, "content.edit") && (
          <Link href="/destinations/new" className={buttonClasses("primary")}>
            New destination
          </Link>
        )}
      </div>

      <div className="overflow-x-auto rounded-card border border-cloud bg-white">
        <table className="w-full min-w-[640px] text-left text-body">
          <thead className="border-b border-cloud text-small text-dusk">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">
                Order
              </th>
              <th scope="col" className="px-5 py-3 font-medium">
                Name
              </th>
              <th scope="col" className="px-5 py-3 font-medium">
                Page
              </th>
              <th scope="col" className="px-5 py-3 font-medium">
                Tours
              </th>
              <th scope="col" className="px-5 py-3 font-medium">
                Status
              </th>
              <th scope="col" className="px-5 py-3 font-medium">
                Updated
              </th>
            </tr>
          </thead>
          <tbody>
            {destinations.map((d) => (
              <tr key={d.id} className="border-b border-mist last:border-b-0 hover:bg-mist">
                <td className="px-5 py-3 text-dusk">{d.displayOrder}</td>
                <td className="px-5 py-3">
                  <Link
                    href={`/destinations/${d.id}`}
                    className="font-medium underline-offset-4 hover:underline"
                  >
                    {d.name}
                  </Link>
                  <div className="text-small text-dusk">/{d.slug}</div>
                </td>
                <td className="px-5 py-3 text-dusk">{d.hasDetail ? "Full page" : "Card only"}</td>
                <td className="px-5 py-3 text-dusk">{d.tourCount}</td>
                <td className="px-5 py-3">
                  <StatusBadge status={d.status} />
                </td>
                <td className="px-5 py-3 text-dusk">{updated.format(new Date(d.updatedAt))}</td>
              </tr>
            ))}
            {destinations.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-dusk">
                  No destinations yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
