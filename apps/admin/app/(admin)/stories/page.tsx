import type { Metadata } from "next";
import Link from "next/link";
import { can } from "@norush/auth";
import { listStoriesForAdmin } from "@norush/database";
import { Eyebrow, Heading, Text, buttonClasses } from "@norush/ui";
import { StatusBadge } from "@/components/StatusBadge";
import { requireStaff } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";

export const metadata: Metadata = { title: "Stories" };

export default async function StoriesPage() {
  const staff = await requireStaff();
  const stories = await listStoriesForAdmin(await staffDb());

  return (
    <div className="flex max-w-6xl flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Eyebrow>Content</Eyebrow>
          <Heading size="h2" as="h1">
            Stories
          </Heading>
          <Text muted>
            Travellers in their own words. The homepage shows up to three published stories, lowest
            order first; the section stays hidden until one is published.
          </Text>
        </div>
        {can(staff.roles, "content.edit") && (
          <Link href="/stories/new" className={buttonClasses("primary")}>
            New story
          </Link>
        )}
      </div>

      <div className="overflow-x-auto rounded-card border border-cloud bg-white">
        <table className="w-full min-w-[640px] text-left text-body">
          <thead className="border-b border-cloud text-small text-dusk">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">
                In their words
              </th>
              <th scope="col" className="px-5 py-3 font-medium">
                Where
              </th>
              <th scope="col" className="px-5 py-3 font-medium">
                Order
              </th>
              <th scope="col" className="px-5 py-3 font-medium">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {stories.map((s) => (
              <tr key={s.id} className="border-b border-mist last:border-b-0 hover:bg-mist">
                <td className="max-w-md px-5 py-3">
                  <Link href={`/stories/${s.id}`} className="font-medium underline-offset-4 hover:underline">
                    {s.quote.length > 80 ? `${s.quote.slice(0, 80)}…` : s.quote}
                  </Link>
                  {s.travellerName && <span className="block text-small text-dusk">{s.travellerName}</span>}
                </td>
                <td className="px-5 py-3 text-dusk">{s.place}</td>
                <td className="px-5 py-3 text-dusk">{s.position}</td>
                <td className="px-5 py-3">
                  <StatusBadge status={s.status} />
                </td>
              </tr>
            ))}
            {stories.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-8 text-center text-dusk">
                  No stories yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
