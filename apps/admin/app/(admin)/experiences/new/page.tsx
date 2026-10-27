import type { Metadata } from "next";
import Link from "next/link";
import { listDestinationOptions } from "@norush/database";
import { Eyebrow, Heading } from "@norush/ui";
import { getMediaLibrary } from "@/lib/media";
import { requirePermission } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";
import { ExperienceForm } from "../ExperienceForm";

export const metadata: Metadata = { title: "New experience" };

export default async function NewExperiencePage() {
  await requirePermission("content.edit");
  const db = await staffDb();
  const [destinations, library] = await Promise.all([
    listDestinationOptions(db),
    getMediaLibrary(db),
  ]);
  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link href="/experiences" className="text-small text-dusk hover:text-ink">
          ← Experiences
        </Link>
        <Eyebrow>New</Eyebrow>
        <Heading size="h2" as="h1">
          New experience
        </Heading>
      </div>
      <ExperienceForm destinations={destinations} library={library} />
    </div>
  );
}
