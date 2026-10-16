import type { Metadata } from "next";
import Link from "next/link";
import { nextJourneyNumber } from "@norush/database";
import { Eyebrow, Heading } from "@norush/ui";
import { requirePermission } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";
import { NewTourForm } from "./NewTourForm";

export const metadata: Metadata = { title: "New tour" };

export default async function NewTourPage() {
  await requirePermission("content.edit");
  const nextNumber = await nextJourneyNumber(await staffDb());
  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link href="/tours" className="text-small text-dusk hover:text-ink">
          ← Tours
        </Link>
        <Eyebrow rule>New</Eyebrow>
        <Heading size="h2" as="h1">
          New tour
        </Heading>
      </div>
      <NewTourForm nextNumber={nextNumber} />
    </div>
  );
}
