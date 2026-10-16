import type { Metadata } from "next";
import Link from "next/link";
import { listFixedDepartureTours } from "@norush/database";
import { Eyebrow, Heading, Text } from "@norush/ui";
import { requirePermission } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";
import { DepartureForm } from "../DepartureForm";

export const metadata: Metadata = { title: "New departure" };

type PageProps = { searchParams: Promise<{ tour?: string }> };

export default async function NewDeparturePage({ searchParams }: PageProps) {
  await requirePermission("departures.manage");
  const { tour } = await searchParams;
  const tours = await listFixedDepartureTours(await staffDb());
  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link href="/departures" className="text-small text-dusk hover:text-ink">
          ← Departures
        </Link>
        <Eyebrow rule>New</Eyebrow>
        <Heading size="h2" as="h1">
          New departure
        </Heading>
      </div>
      {tours.length === 0 ? (
        <Text muted>
          No tour is sold as fixed departures yet. Tick “Fixed departure” under Selling modes on a
          tour first.
        </Text>
      ) : (
        <DepartureForm tours={tours} tourId={tour} />
      )}
    </div>
  );
}
