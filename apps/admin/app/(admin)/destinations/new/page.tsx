import type { Metadata } from "next";
import Link from "next/link";
import { Eyebrow, Heading } from "@norush/ui";
import { requirePermission } from "@/lib/staff";
import { NewDestinationForm } from "./NewDestinationForm";

export const metadata: Metadata = { title: "New destination" };

export default async function NewDestinationPage() {
  await requirePermission("content.edit");
  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link href="/destinations" className="text-small text-dusk hover:text-ink">
          ← Destinations
        </Link>
        <Eyebrow rule>New</Eyebrow>
        <Heading size="h2" as="h1">
          New destination
        </Heading>
      </div>
      <NewDestinationForm />
    </div>
  );
}
