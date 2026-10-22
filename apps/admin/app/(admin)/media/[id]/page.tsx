import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { can } from "@norush/auth";
import { getMediaForEdit } from "@norush/database";
import { Eyebrow, Heading, Text } from "@norush/ui";
import { DeleteButton } from "@/components/DeleteButton";
import { FormSection } from "@/components/form/fields";
import { previewSrc } from "@/lib/media";
import { requireStaff } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";
import { deleteMediaAction } from "../actions";
import { DetailsForm } from "./DetailsForm";

type PageProps = { params: Promise<{ id: string }>; searchParams: Promise<{ uploaded?: string }> };

export const metadata: Metadata = { title: "Media" };

export default async function MediaDetailPage({ params, searchParams }: PageProps) {
  const staff = await requireStaff();
  const { id } = await params;
  const { uploaded } = await searchParams;
  const media = await getMediaForEdit(await staffDb(), id);
  if (!media) notFound();
  const canEdit = can(staff.roles, "content.edit");
  const noun = media.kind === "video" ? "video" : "image";

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link href="/media" className="text-small text-dusk hover:text-ink">
          ← Media
        </Link>
        <Eyebrow>{media.kind === "video" ? "Video" : "Image"}</Eyebrow>
        <Heading size="h2" as="h1">
          {media.kind === "video" ? "Video details" : "Image details"}
        </Heading>
        {uploaded && (
          <p
            role="status"
            className="rounded-input border border-cloud bg-white px-4 py-3 text-small"
          >
            {media.kind === "video"
              ? "Uploaded. Choose it as the hero video on a tour or destination."
              : "Uploaded. Choose it as an image on a tour, destination, experience or place to stay."}
          </p>
        )}
      </div>

      {media.src && (
        <div className="flex flex-col gap-2">
          <div className="relative aspect-[3/2] overflow-hidden rounded-card border border-cloud bg-mist">
            {media.kind === "video" ? (
              <video
                src={media.src}
                controls
                muted
                playsInline
                preload="metadata"
                aria-label={media.altText}
                className="size-full object-contain"
              />
            ) : (
              <Image
                src={previewSrc(media.src)}
                alt={media.altText}
                fill
                unoptimized
                sizes="768px"
                className="object-contain"
              />
            )}
          </div>
          <Text size="meta">
            {media.width && media.height ? `${media.width} × ${media.height} px · ` : ""}
            {media.uploaded ? "Uploaded" : "Bundled with the website"}
          </Text>
        </div>
      )}

      {canEdit ? <DetailsForm media={media} /> : <Text muted>{media.altText}</Text>}

      <FormSection title="Used on">
        {media.uses.length === 0 ? (
          <p className="text-small text-dusk">Not used anywhere yet.</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {media.uses.map((use) => (
              <li key={`${use.kind}-${use.href}`} className="text-body">
                <span className="text-small text-dusk">{use.kind}: </span>
                <Link href={use.href} className="underline-offset-4 hover:underline">
                  {use.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </FormSection>

      {canEdit && media.uses.length === 0 && (
        <DeleteButton
          run={deleteMediaAction.bind(null, media.id)}
          label={`Delete ${noun}`}
          confirmText={`Delete this ${noun}? This cannot be undone.`}
        />
      )}
    </div>
  );
}
