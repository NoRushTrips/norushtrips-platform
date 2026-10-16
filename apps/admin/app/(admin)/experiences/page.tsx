import type { Metadata } from "next";
import Link from "next/link";
import { can } from "@norush/auth";
import { listExperiencesForAdmin } from "@norush/database";
import { Eyebrow, Heading, Text, buttonClasses } from "@norush/ui";
import { requireStaff } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";

export const metadata: Metadata = { title: "Experiences" };

export default async function ExperiencesPage() {
  const staff = await requireStaff();
  const experiences = await listExperiencesForAdmin(await staffDb());

  return (
    <div className="flex max-w-6xl flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Eyebrow rule>Content</Eyebrow>
          <Heading size="h2" as="h1">
            Experiences
          </Heading>
          <Text muted>
            A shared list that tours pick from. An experience is public only while a published tour
            uses it.
          </Text>
        </div>
        {can(staff.roles, "content.edit") && (
          <Link href="/experiences/new" className={buttonClasses("primary")}>
            New experience
          </Link>
        )}
      </div>

      <div className="overflow-x-auto rounded-card border border-cloud bg-white">
        <table className="w-full min-w-[560px] text-left text-body">
          <thead className="border-b border-cloud text-small text-dusk">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">
                Title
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
            {experiences.map((x) => (
              <tr key={x.id} className="border-b border-mist last:border-b-0 hover:bg-mist">
                <td className="px-5 py-3">
                  <Link
                    href={`/experiences/${x.id}`}
                    className="font-medium underline-offset-4 hover:underline"
                  >
                    {x.title}
                  </Link>
                </td>
                <td className="px-5 py-3 text-dusk">{x.destination ?? "—"}</td>
                <td className="px-5 py-3 text-dusk">{x.tourCount}</td>
              </tr>
            ))}
            {experiences.length === 0 && (
              <tr>
                <td colSpan={3} className="px-5 py-8 text-center text-dusk">
                  No experiences yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
