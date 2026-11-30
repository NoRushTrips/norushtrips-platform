import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { can } from "@norush/auth";
import { getBusinessProfile } from "@norush/database";
import { Eyebrow, Heading, Text } from "@norush/ui";
import { getMediaLibrary } from "@/lib/media";
import { requireStaff } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";
import { BusinessForm } from "./BusinessForm";

export const metadata: Metadata = { title: "Business identity" };

/** Business identity (owner request, 27 October 2026): ADMIN only. */
export default async function BusinessPage() {
  const staff = await requireStaff();
  if (!can(staff.roles, "settings.manage")) notFound();
  const db = await staffDb();
  const [profile, library] = await Promise.all([getBusinessProfile(db), getMediaLibrary(db)]);

  return (
    <div className="flex max-w-4xl flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Eyebrow>Website</Eyebrow>
        <Heading size="h2" as="h1">
          Business identity
        </Heading>
        <Text muted className="max-w-2xl">
          Contact details, social profiles and the facts search engines and AI assistants use to
          describe NoRush. Keep the name, address and phone exactly as on your Google Business
          Profile. Changes appear on the website as soon as you save.
        </Text>
      </div>
      <BusinessForm profile={profile} library={library} />
    </div>
  );
}
