import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { can } from "@norush/auth";
import { listMediaForAdmin } from "@norush/database";
import { Eyebrow, Heading, Text } from "@norush/ui";
import { previewSrc } from "@/lib/media";
import { requireStaff } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";
import { UploadForm } from "./UploadForm";

export const metadata: Metadata = { title: "Media" };

export default async function MediaPage() {
  const staff = await requireStaff();
  const media = await listMediaForAdmin(await staffDb());

  return (
    <div className="flex max-w-6xl flex-col gap-10">
      <div className="flex flex-col gap-2">
        <Eyebrow>Content</Eyebrow>
        <Heading size="h2" as="h1">
          Media
        </Heading>
        <Text muted>
          Images for tours, destinations, experiences and places to stay, and hero videos for tours
          and destinations. Every file needs alt text or a description.
        </Text>
      </div>

      {can(staff.roles, "content.edit") && (
        <div className="max-w-3xl">
          <UploadForm />
        </div>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="text-h3">Library</h2>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {media.map((m) => (
            <li key={m.id}>
              <Link
                href={`/media/${m.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-card border border-cloud bg-white hover:border-ink"
              >
                <div className="relative aspect-[4/3] bg-mist">
                  {m.src && m.kind === "video" && (
                    <>
                      <video
                        src={m.src}
                        muted
                        playsInline
                        preload="metadata"
                        aria-label={m.altText}
                        className="size-full object-cover"
                      />
                      <span className="absolute top-2 left-2 rounded-full bg-ink px-2.5 py-1 text-small text-white">
                        Video
                      </span>
                    </>
                  )}
                  {m.src && m.kind === "image" && (
                    <Image
                      src={previewSrc(m.src)}
                      alt={m.altText}
                      fill
                      unoptimized
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-1 p-3">
                  <p className="line-clamp-2 text-small">{m.altText}</p>
                  <p className="mt-auto text-small text-dusk">
                    {m.uses.length === 0
                      ? "Not used"
                      : `Used ${m.uses.length === 1 ? "once" : `${m.uses.length} times`}`}
                    {!m.uploaded && " · bundled"}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        {media.length === 0 && <Text muted>Nothing uploaded yet.</Text>}
      </section>
    </div>
  );
}
