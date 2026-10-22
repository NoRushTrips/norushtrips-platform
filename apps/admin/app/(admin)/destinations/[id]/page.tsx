import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { can } from "@norush/auth";
import { getDestinationForEdit, listMediaOptions } from "@norush/database";
import { availableActions } from "@norush/domain";
import { Eyebrow, Heading, Text } from "@norush/ui";
import { PublishBar } from "@/components/PublishBar";
import { StatusBadge } from "@/components/StatusBadge";
import { requireStaff } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";
import { changeDestinationStatusAction } from "../actions";
import { DestinationForm } from "./DestinationForm";

type PageProps = { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const destination = await getDestinationForEdit(await staffDb(), (await params).id);
  return { title: destination ? `Edit · ${destination.name}` : "Destination" };
}

export default async function EditDestinationPage({ params, searchParams }: PageProps) {
  const staff = await requireStaff();
  const { id } = await params;
  const { created } = await searchParams;
  const db = await staffDb();
  const [destination, media, videos] = await Promise.all([
    getDestinationForEdit(db, id),
    listMediaOptions(db),
    listMediaOptions(db, "video"),
  ]);
  if (!destination) notFound();

  const canEdit = can(staff.roles, "content.edit");
  const actions = canEdit
    ? availableActions(destination.status, can(staff.roles, "content.publish"))
    : [];

  return (
    <div className="flex max-w-5xl flex-col gap-8">
      <div className="flex flex-col gap-4">
        <Link href="/destinations" className="text-small text-dusk hover:text-ink">
          ← Destinations
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Eyebrow>Destination</Eyebrow>
            <Heading size="h2" as="h1">
              {destination.name}
            </Heading>
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={destination.status} />
              <Text size="meta" as="span">
                /destinations/{destination.slug}
                {destination.intro === null && " · card only until the introduction is written"}
              </Text>
            </div>
          </div>
          <PublishBar
            run={changeDestinationStatusAction.bind(null, destination.id)}
            actions={actions}
          />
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
        <DestinationForm destination={destination} media={media} videos={videos} />
      ) : (
        <Text muted>You can view destinations but not edit them.</Text>
      )}
    </div>
  );
}
