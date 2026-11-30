import type { Metadata } from "next";
import Link from "next/link";
import { listStoryTourOptions } from "@norush/database";
import { Eyebrow, Heading } from "@norush/ui";
import { getMediaLibrary } from "@/lib/media";
import { requirePermission } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";
import { StoryForm } from "../StoryForm";

export const metadata: Metadata = { title: "New story" };

export default async function NewStoryPage() {
  await requirePermission("content.edit");
  const db = await staffDb();
  const [tours, library] = await Promise.all([listStoryTourOptions(db), getMediaLibrary(db)]);
  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link href="/stories" className="text-small text-dusk hover:text-ink">
          ← Stories
        </Link>
        <Eyebrow>New</Eyebrow>
        <Heading size="h2" as="h1">
          New story
        </Heading>
      </div>
      <StoryForm tours={tours} library={library} />
    </div>
  );
}
