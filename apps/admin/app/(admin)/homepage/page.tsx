import type { Metadata } from "next";
import { can } from "@norush/auth";
import { getHomeSettingsForEdit } from "@norush/database";
import { Eyebrow, Heading, Text } from "@norush/ui";
import { getMediaLibrary } from "@/lib/media";
import { requireStaff } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";
import { HomepageForm } from "./HomepageForm";

export const metadata: Metadata = { title: "Homepage" };

export default async function HomepagePage() {
  const staff = await requireStaff();
  const db = await staffDb();
  const [settings, library] = await Promise.all([getHomeSettingsForEdit(db), getMediaLibrary(db)]);

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Eyebrow>Website</Eyebrow>
        <Heading size="h2" as="h1">
          Homepage
        </Heading>
        <Text muted>Changes appear on the website as soon as you save.</Text>
      </div>
      {can(staff.roles, "content.edit") ? (
        <HomepageForm settings={settings} library={library} />
      ) : (
        <Text muted>You can view the homepage settings but not change them.</Text>
      )}
    </div>
  );
}
