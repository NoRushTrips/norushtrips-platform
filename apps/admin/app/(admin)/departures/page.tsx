import type { Metadata } from "next";
import Link from "next/link";
import { can } from "@norush/auth";
import { listDepartures } from "@norush/database";
import { Eyebrow, Heading, Text, buttonClasses } from "@norush/ui";
import { today } from "@/lib/format";
import { requireStaff } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";
import { DepartureTable } from "./DepartureTable";

export const metadata: Metadata = { title: "Departures" };

type PageProps = { searchParams: Promise<{ past?: string }> };

export default async function DeparturesPage({ searchParams }: PageProps) {
  const staff = await requireStaff();
  const showPast = (await searchParams).past === "1";
  const departures = await listDepartures(await staffDb(), showPast ? {} : { fromDate: today() });

  return (
    <div className="flex max-w-6xl flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Eyebrow rule>Operations</Eyebrow>
          <Heading size="h2" as="h1">
            Departures
          </Heading>
          <Text muted>
            Dated small-group runs of tours sold as fixed departures. Not shown on the website yet.
          </Text>
        </div>
        {can(staff.roles, "departures.manage") && (
          <Link href="/departures/new" className={buttonClasses("primary")}>
            New departure
          </Link>
        )}
      </div>
      <div className="flex gap-4 text-small">
        <Link
          href="/departures"
          aria-current={!showPast ? "page" : undefined}
          className={
            showPast ? "text-dusk hover:text-ink" : "font-medium underline underline-offset-4"
          }
        >
          Upcoming
        </Link>
        <Link
          href="/departures?past=1"
          aria-current={showPast ? "page" : undefined}
          className={
            showPast ? "font-medium underline underline-offset-4" : "text-dusk hover:text-ink"
          }
        >
          All, including past
        </Link>
      </div>
      <DepartureTable departures={departures} />
    </div>
  );
}
