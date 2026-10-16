import type { Metadata } from "next";
import Link from "next/link";
import { can } from "@norush/auth";
import { listToursForAdmin } from "@norush/database";
import { Eyebrow, Heading, Text, buttonClasses } from "@norush/ui";
import { StatusBadge } from "@/components/StatusBadge";
import { requireStaff } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";

export const metadata: Metadata = { title: "Tours" };

const updated = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export default async function ToursPage() {
  const staff = await requireStaff();
  const tours = await listToursForAdmin(await staffDb());

  return (
    <div className="flex max-w-6xl flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Eyebrow rule>Content</Eyebrow>
          <Heading size="h2" as="h1">
            Tours
          </Heading>
          <Text muted>Shown on the website as Journeys. Only published tours are public.</Text>
        </div>
        {can(staff.roles, "content.edit") && (
          <Link href="/tours/new" className={buttonClasses("primary")}>
            New tour
          </Link>
        )}
      </div>

      <div className="overflow-x-auto rounded-card border border-cloud bg-white">
        <table className="w-full min-w-[640px] text-left text-body">
          <thead className="border-b border-cloud text-small text-dusk">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">
                No.
              </th>
              <th scope="col" className="px-5 py-3 font-medium">
                Title
              </th>
              <th scope="col" className="px-5 py-3 font-medium">
                Destination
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
            {tours.map((t) => (
              <tr key={t.id} className="border-b border-mist last:border-b-0 hover:bg-mist">
                <td className="px-5 py-3 text-dusk">{String(t.journeyNumber).padStart(2, "0")}</td>
                <td className="px-5 py-3">
                  <Link
                    href={`/tours/${t.id}`}
                    className="font-medium underline-offset-4 hover:underline"
                  >
                    {t.title}
                  </Link>
                  <div className="text-small text-dusk">/{t.slug}</div>
                </td>
                <td className="px-5 py-3 text-dusk">{t.destination ?? "—"}</td>
                <td className="px-5 py-3">
                  <StatusBadge status={t.status} />
                </td>
                <td className="px-5 py-3 text-dusk">{updated.format(new Date(t.updatedAt))}</td>
              </tr>
            ))}
            {tours.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-dusk">
                  No tours yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
