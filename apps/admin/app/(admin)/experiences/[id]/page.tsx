import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { can } from "@norush/auth";
import { getExperienceForEdit, listDestinationOptions } from "@norush/database";
import { Eyebrow, Heading, Text } from "@norush/ui";
import { DeleteButton } from "@/components/DeleteButton";
import { FormSection } from "@/components/form/fields";
import { UsedBy } from "@/components/UsedBy";
import { getMediaLibrary } from "@/lib/media";
import { requireStaff } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";
import { deleteExperienceAction } from "../actions";
import { ExperienceForm } from "../ExperienceForm";

type PageProps = { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const experience = await getExperienceForEdit(await staffDb(), (await params).id);
  return { title: experience ? `Edit · ${experience.title}` : "Experience" };
}

export default async function EditExperiencePage({ params, searchParams }: PageProps) {
  const staff = await requireStaff();
  const { id } = await params;
  const { created } = await searchParams;
  const db = await staffDb();
  const [experience, destinations, library] = await Promise.all([
    getExperienceForEdit(db, id),
    listDestinationOptions(db),
    getMediaLibrary(db),
  ]);
  if (!experience) notFound();
  const canEdit = can(staff.roles, "content.edit");

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link href="/experiences" className="text-small text-dusk hover:text-ink">
          ← Experiences
        </Link>
        <Eyebrow>Experience</Eyebrow>
        <Heading size="h2" as="h1">
          {experience.title}
        </Heading>
        {created && (
          <p
            role="status"
            className="rounded-input border border-cloud bg-white px-4 py-3 text-small"
          >
            Experience created. Add it to a tour from the tour’s Experiences section.
          </p>
        )}
      </div>
      {canEdit ? (
        <ExperienceForm experience={experience} destinations={destinations} library={library} />
      ) : (
        <Text muted>You can view experiences but not edit them.</Text>
      )}
      <FormSection title="Tours">
        <UsedBy tours={experience.usedBy} thing="experience" />
      </FormSection>
      {canEdit && experience.usedBy.length === 0 && (
        <DeleteButton
          run={deleteExperienceAction.bind(null, experience.id)}
          label="Delete experience"
          confirmText={`Delete “${experience.title}”? This cannot be undone.`}
        />
      )}
    </div>
  );
}
