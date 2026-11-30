import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { can } from "@norush/auth";
import { getStoryForEdit, listStoryTourOptions } from "@norush/database";
import { availableActions } from "@norush/domain";
import { Eyebrow, Heading, Text } from "@norush/ui";
import { DeleteButton } from "@/components/DeleteButton";
import { PublishBar } from "@/components/PublishBar";
import { StatusBadge } from "@/components/StatusBadge";
import { getMediaLibrary } from "@/lib/media";
import { requireStaff } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";
import { changeStoryStatusAction, deleteStoryAction } from "../actions";
import { StoryForm } from "../StoryForm";

type PageProps = { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const story = await getStoryForEdit(await staffDb(), (await params).id);
  return { title: story ? `Edit · Story from ${story.place}` : "Story" };
}

export default async function EditStoryPage({ params, searchParams }: PageProps) {
  const staff = await requireStaff();
  const { id } = await params;
  const { created } = await searchParams;
  const db = await staffDb();
  const [story, tours, library] = await Promise.all([
    getStoryForEdit(db, id),
    listStoryTourOptions(db),
    getMediaLibrary(db),
  ]);
  if (!story) notFound();
  const canEdit = can(staff.roles, "content.edit");
  const actions = canEdit ? availableActions(story.status, can(staff.roles, "content.publish")) : [];

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-4">
        <Link href="/stories" className="text-small text-dusk hover:text-ink">
          ← Stories
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Eyebrow>Story</Eyebrow>
            <Heading size="h2" as="h1">
              From {story.place}
            </Heading>
            <StatusBadge status={story.status} />
          </div>
          <PublishBar run={changeStoryStatusAction.bind(null, story.id)} actions={actions} />
        </div>
        {created && (
          <p role="status" className="rounded-input border border-cloud bg-white px-4 py-3 text-small">
            Draft created. Submit it for review or publish it when the traveller has agreed.
          </p>
        )}
      </div>
      {canEdit ? (
        <StoryForm story={story} tours={tours} library={library} />
      ) : (
        <Text muted>You can view stories but not edit them.</Text>
      )}
      {canEdit && story.status !== "published" && (
        <DeleteButton
          run={deleteStoryAction.bind(null, story.id)}
          label="Delete story"
          confirmText="Delete this story? This cannot be undone."
        />
      )}
    </div>
  );
}
