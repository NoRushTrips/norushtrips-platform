import type { Metadata } from "next";
import Link from "next/link";
import { can } from "@norush/auth";
import { listAccommodationsForAdmin } from "@norush/database";
import { Eyebrow, Heading, Text, buttonClasses } from "@norush/ui";
import { requireStaff } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";

export const metadata: Metadata = { title: "Accommodations" };

export default async function AccommodationsPage() {
  const staff = await requireStaff();
  const accommodations = await listAccommodationsForAdmin(await staffDb());

  return (
    <div className="flex max-w-6xl flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Eyebrow rule>Content</Eyebrow>
          <Heading size="h2" as="h1">
            Accommodations
          </Heading>
          <Text muted>
            Places to stay that tours pick from. A place is public only while a published tour stays
            there.
          </Text>
        </div>
        {can(staff.roles, "content.edit") && (
          <Link href="/accommodations/new" className={buttonClasses("primary")}>
            New place to stay
          </Link>
        )}
      </div>

      <div className="overflow-x-auto rounded-card border border-cloud bg-white">
        <table className="w-full min-w-[640px] text-left text-body">
          <thead className="border-b border-cloud text-small text-dusk">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">
                Location
              </th>
              <th scope="col" className="px-5 py-3 font-medium">
                Name
              </th>
              <th scope="col" className="px-5 py-3 font-medium">
                Destination
              </th>
              <th scope="col" className="px-5 py-3 font-medium">
                Tours
              </th>
            </tr>
          </thead>
          <tbody>
            {accommodations.map((a) => (
              <tr key={a.id} className="border-b border-mist last:border-b-0 hover:bg-mist">
                <td className="px-5 py-3 text-dusk">{a.location}</td>
                <td className="px-5 py-3">
                  <Link
                    href={`/accommodations/${a.id}`}
                    className="font-medium underline-offset-4 hover:underline"
                  >
                    {a.name}
                  </Link>
                </td>
                <td className="px-5 py-3 text-dusk">{a.destination ?? "—"}</td>
                <td className="px-5 py-3 text-dusk">{a.tourCount}</td>
              </tr>
            ))}
            {accommodations.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-8 text-center text-dusk">
                  No places to stay yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
