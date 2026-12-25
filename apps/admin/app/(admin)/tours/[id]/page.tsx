import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { can } from "@norush/auth";
import {
  getTourForEdit,
  listAccommodationOptions,
  listDepartures,
  listDestinationOptions,
  listExperienceOptions,
} from "@norush/database";
import { availableActions } from "@norush/domain";
import { Eyebrow, Heading, Text, buttonClasses } from "@norush/ui";
import { DuplicateButton } from "@/components/DuplicateButton";
import { PublishBar } from "@/components/PublishBar";
import { StatusBadge } from "@/components/StatusBadge";
import { today } from "@/lib/format";
import { getMediaLibrary } from "@/lib/media";
import { requireStaff } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";
import { DepartureTable } from "../../departures/DepartureTable";
import { changeTourStatusAction, duplicateTourAction } from "../actions";
import { TourForm } from "./TourForm";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string; duplicated?: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const tour = await getTourForEdit(await staffDb(), (await params).id);
  return { title: tour ? `Edit · ${tour.title}` : "Tour" };
}

export default async function EditTourPage({ params, searchParams }: PageProps) {
  const staff = await requireStaff();
  const { id } = await params;
  const { created, duplicated } = await searchParams;
  const db = await staffDb();
  const [tour, destinations, library, experiences, accommodations] = await Promise.all([
    getTourForEdit(db, id),
    listDestinationOptions(db),
    getMediaLibrary(db),
    listExperienceOptions(db),
    listAccommodationOptions(db),
  ]);
  if (!tour) notFound();
  const fixedDepartures = tour.sellingModes.includes("FIXED_DEPARTURE");
  const departures = fixedDepartures
    ? await listDepartures(db, { tourId: tour.id, fromDate: today() })
    : [];

  const canEdit = can(staff.roles, "content.edit");
  // Shown on the tour form's price tab for editors, or on its own for staff who cannot edit.
  const departureList = fixedDepartures ? (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-h3">Upcoming departures</h2>
          <Text size="meta">This tour is sold as fixed departures.</Text>
        </div>
        {can(staff.roles, "departures.manage") && (
          <Link href={`/departures/new?tour=${tour.id}`} className={buttonClasses("secondary")}>
            Add departure
          </Link>
        )}
      </div>
      <DepartureTable departures={departures} showTour={false} />
    </section>
  ) : null;
  const actions = canEdit ? availableActions(tour.status, can(staff.roles, "content.publish")) : [];

  return (
    <div className="flex max-w-5xl flex-col gap-8">
      <div className="flex flex-col gap-4">
        <Link href="/tours" className="text-small text-dusk hover:text-ink">
          ← Tours
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Eyebrow>Journey {String(tour.journeyNumber).padStart(2, "0")}</Eyebrow>
            <Heading size="h2" as="h1">
              {tour.title}
            </Heading>
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={tour.status} />
              <Text size="meta" as="span">
                /journeys/{tour.slug}
              </Text>
            </div>
          </div>
          <div className="flex flex-wrap items-start gap-3">
            <PublishBar run={changeTourStatusAction.bind(null, tour.id)} actions={actions} />
            {canEdit && (
              <DuplicateButton run={duplicateTourAction.bind(null, tour.id)} label="Duplicate" />
            )}
          </div>
        </div>
        {created && (
          <p
            role="status"
            className="rounded-input border border-cloud bg-white px-4 py-3 text-small"
          >
            Draft created. Add the content below, then submit it for review or publish it.
          </p>
        )}
        {duplicated && (
          <p
            role="status"
            className="rounded-input border border-cloud bg-white px-4 py-3 text-small"
          >
            Copy created as a draft, with everything from the original. It stays off the website
            until you publish it. Change the title and web address before you do.
          </p>
        )}
      </div>
      {canEdit ? (
        <TourForm
          tour={tour}
          options={{ destinations, library, experiences, accommodations }}
          departures={departureList}
        />
      ) : (
        <>
          {departureList}
          <Text muted>You can view tours but not edit them.</Text>
        </>
      )}
    </div>
  );
}
