import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { can } from "@norush/auth";
import {
  getAccommodationForEdit,
  getAccommodationResearch,
  listAccommodationPhotos,
  listDestinationOptions,
} from "@norush/database";
import { Eyebrow, Heading, Text } from "@norush/ui";
import { DeleteButton } from "@/components/DeleteButton";
import { FormSection } from "@/components/form/fields";
import { UsedBy } from "@/components/UsedBy";
import { getMediaLibrary } from "@/lib/media";
import { requireStaff } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";
import { AccommodationForm } from "../AccommodationForm";
import { deleteAccommodationAction } from "../actions";
import { HotelResearch } from "../HotelResearch";

type PageProps = { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const accommodation = await getAccommodationForEdit(await staffDb(), (await params).id);
  return { title: accommodation ? `Edit · ${accommodation.name}` : "Place to stay" };
}

export default async function EditAccommodationPage({ params, searchParams }: PageProps) {
  const staff = await requireStaff();
  const { id } = await params;
  const { created } = await searchParams;
  const db = await staffDb();
  const [accommodation, destinations, library, research, photos] = await Promise.all([
    getAccommodationForEdit(db, id),
    listDestinationOptions(db),
    getMediaLibrary(db),
    getAccommodationResearch(db, id),
    listAccommodationPhotos(db, id),
  ]);
  if (!accommodation) notFound();
  const canEdit = can(staff.roles, "content.edit");

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link href="/accommodations" className="text-small text-dusk hover:text-ink">
          ← Accommodations
        </Link>
        <Eyebrow>{accommodation.location}</Eyebrow>
        <Heading size="h2" as="h1">
          {accommodation.name}
        </Heading>
        {created && (
          <p
            role="status"
            className="rounded-input border border-cloud bg-white px-4 py-3 text-small"
          >
            Place to stay created. Add it to a tour from the tour’s Stays section.
          </p>
        )}
      </div>
      {canEdit ? (
        <AccommodationForm
          accommodation={accommodation}
          destinations={destinations}
          library={library}
        />
      ) : (
        <Text muted>You can view places to stay but not edit them.</Text>
      )}
      {research && <HotelResearch research={research} photos={photos} />}
      <FormSection title="Tours">
        <UsedBy tours={accommodation.usedBy} thing="place to stay" />
      </FormSection>
      {canEdit && accommodation.usedBy.length === 0 && (
        <DeleteButton
          run={deleteAccommodationAction.bind(null, accommodation.id)}
          label="Delete place to stay"
          confirmText={`Delete “${accommodation.name}”? This cannot be undone.`}
        />
      )}
    </div>
  );
}
