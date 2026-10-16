import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { can } from "@norush/auth";
import {
  getTourForEdit,
  listAccommodationOptions,
  listDestinationOptions,
  listExperienceOptions,
  listMediaOptions,
} from "@norush/database";
import { availableActions } from "@norush/domain";
import { Eyebrow, Heading, Text } from "@norush/ui";
import { PublishBar } from "@/components/PublishBar";
import { StatusBadge } from "@/components/StatusBadge";
import { requireStaff } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";
import { changeTourStatusAction } from "../actions";
import { TourForm } from "./TourForm";

type PageProps = { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const tour = await getTourForEdit(await staffDb(), (await params).id);
  return { title: tour ? `Edit · ${tour.title}` : "Tour" };
}

export default async function EditTourPage({ params, searchParams }: PageProps) {
  const staff = await requireStaff();
  const { id } = await params;
  const { created } = await searchParams;
  const db = await staffDb();
  const [tour, destinations, media, experiences, accommodations] = await Promise.all([
    getTourForEdit(db, id),
    listDestinationOptions(db),
    listMediaOptions(db),
    listExperienceOptions(db),
    listAccommodationOptions(db),
  ]);
  if (!tour) notFound();

  const canEdit = can(staff.roles, "content.edit");
  const actions = canEdit ? availableActions(tour.status, can(staff.roles, "content.publish")) : [];

  return (
    <div className="flex max-w-5xl flex-col gap-8">
      <div className="flex flex-col gap-4">
        <Link href="/tours" className="text-small text-dusk hover:text-ink">
          ← Tours
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Eyebrow rule>Journey {String(tour.journeyNumber).padStart(2, "0")}</Eyebrow>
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
          <PublishBar run={changeTourStatusAction.bind(null, tour.id)} actions={actions} />
        </div>
        {created && (
          <p
            role="status"
            className="rounded-input border border-cloud bg-white px-4 py-3 text-small"
          >
            Draft created. Add the content below, then submit it for review or publish it.
          </p>
        )}
      </div>
      {canEdit ? (
        <TourForm tour={tour} options={{ destinations, media, experiences, accommodations }} />
      ) : (
        <Text muted>You can view tours but not edit them.</Text>
      )}
    </div>
  );
}
