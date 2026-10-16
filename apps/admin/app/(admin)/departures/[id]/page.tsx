import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { can } from "@norush/auth";
import { getDepartureForEdit, listFixedDepartureTours } from "@norush/database";
import { Eyebrow, Heading, Text } from "@norush/ui";
import { DeleteButton } from "@/components/DeleteButton";
import { formatDay } from "@/lib/format";
import { requireStaff } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";
import { deleteDepartureAction } from "../actions";
import { DepartureForm } from "../DepartureForm";

type PageProps = { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> };

export const metadata: Metadata = { title: "Departure" };

export default async function EditDeparturePage({ params, searchParams }: PageProps) {
  const staff = await requireStaff();
  const { id } = await params;
  const { created } = await searchParams;
  const db = await staffDb();
  const [departure, tours] = await Promise.all([
    getDepartureForEdit(db, id),
    listFixedDepartureTours(db),
  ]);
  if (!departure) notFound();
  const canManage = can(staff.roles, "departures.manage");
  // Keep the current tour selectable even if it is no longer sold as fixed departures.
  const options = tours.some((t) => t.id === departure.tour.id)
    ? tours
    : [
        { id: departure.tour.id, label: departure.tour.title, durationDays: 0, sellingModes: [] },
        ...tours,
      ];

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link href="/departures" className="text-small text-dusk hover:text-ink">
          ← Departures
        </Link>
        <Eyebrow rule>{departure.tour.title}</Eyebrow>
        <Heading size="h2" as="h1">
          {formatDay(departure.startDate)} – {formatDay(departure.endDate)}
        </Heading>
        <Link href={`/tours/${departure.tour.id}`} className="text-small text-dusk underline">
          Open the tour
        </Link>
        {created && (
          <p
            role="status"
            className="rounded-input border border-cloud bg-white px-4 py-3 text-small"
          >
            Departure created.
          </p>
        )}
      </div>
      {canManage ? (
        <>
          <DepartureForm departure={departure} tours={options} />
          <DeleteButton
            run={deleteDepartureAction.bind(null, departure.id)}
            label="Delete departure"
            confirmText="Delete this departure? This cannot be undone."
          />
        </>
      ) : (
        <Text muted>You can view departures but not change them.</Text>
      )}
    </div>
  );
}
