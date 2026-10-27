import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { can } from "@norush/auth";
import { notFound } from "next/navigation";
import { listMediaFolders, listMediaForAdmin } from "@norush/database";
import { Eyebrow, Heading, Text } from "@norush/ui";
import { DeleteButton } from "@/components/DeleteButton";
import { previewSrc } from "@/lib/media";
import { childFolders, folderPath, folderTrail } from "@/lib/media-library";
import { requireStaff } from "@/lib/staff";
import { staffDb } from "@/lib/supabase";
import { deleteFolderAction } from "./actions";
import { NewFolderForm, RenameFolderForm } from "./FolderForms";
import { UploadForm } from "./UploadForm";

export const metadata: Metadata = { title: "Media" };

type PageProps = { searchParams: Promise<{ folder?: string }> };

/** The library, one folder at a time (?folder=…; none = the top level). */
export default async function MediaPage({ searchParams }: PageProps) {
  const staff = await requireStaff();
  const db = await staffDb();
  const [allMedia, folders] = await Promise.all([listMediaForAdmin(db), listMediaFolders(db)]);
  const folderId = (await searchParams).folder ?? null;
  const folder = folderId ? folders.find((f) => f.id === folderId) : undefined;
  if (folderId && !folder) notFound();

  const canEdit = can(staff.roles, "content.edit");
  const trail = folderTrail(folders, folderId);
  const subfolders = childFolders(folders, folderId);
  const media = allMedia.filter((m) => m.folderId === folderId);
  const isEmpty = subfolders.length === 0 && media.length === 0;
  const countIn = (id: string) => {
    const files = allMedia.filter((m) => m.folderId === id).length;
    const sub = folders.filter((f) => f.parentId === id).length;
    return (
      [
        files > 0 && `${files} ${files === 1 ? "file" : "files"}`,
        sub > 0 && `${sub} ${sub === 1 ? "folder" : "folders"}`,
      ]
        .filter(Boolean)
        .join(" · ") || "Empty"
    );
  };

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

      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Folders">
            <ol className="flex flex-wrap items-center gap-2 text-body">
              <li>
                {folder ? (
                  <Link href="/media" className="text-dusk hover:text-ink">
                    All media
                  </Link>
                ) : (
                  <span aria-current="page" className="font-medium">
                    All media
                  </span>
                )}
              </li>
              {trail.map((f, i) => (
                <li key={f.id} className="flex items-center gap-2">
                  <span aria-hidden="true" className="text-dusk">
                    /
                  </span>
                  {i === trail.length - 1 ? (
                    <span aria-current="page" className="font-medium">
                      {f.name}
                    </span>
                  ) : (
                    <Link href={`/media?folder=${f.id}`} className="text-dusk hover:text-ink">
                      {f.name}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          {canEdit && (
            <div className="flex flex-wrap items-start gap-3">
              <NewFolderForm parentId={folderId} />
              {folder && <RenameFolderForm key={folder.id} id={folder.id} name={folder.name} />}
              {folder && isEmpty && (
                <DeleteButton
                  run={deleteFolderAction.bind(null, folder.id, folder.parentId)}
                  label="Delete folder"
                  confirmText={`Delete the empty folder "${folder.name}"?`}
                />
              )}
            </div>
          )}
        </div>

        {canEdit && (
          <div className="max-w-3xl">
            <UploadForm
              folderId={folderId}
              folderName={folderId ? folderPath(folders, folderId) : null}
            />
          </div>
        )}

        {subfolders.length > 0 && (
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {subfolders.map((f) => (
              <li key={f.id}>
                <Link
                  href={`/media?folder=${f.id}`}
                  className="flex items-center gap-3 rounded-card border border-cloud bg-white p-4 hover:border-ink"
                >
                  <FolderIcon />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-body font-medium">{f.name}</span>
                    <span className="text-small text-dusk">{countIn(f.id)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}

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
        {isEmpty && (
          <Text muted>
            {folder
              ? "This folder is empty. Upload files into it above, or move files here from their detail page."
              : "Nothing uploaded yet."}
          </Text>
        )}
      </section>
    </div>
  );
}

function FolderIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 20" className="h-6 w-7 shrink-0 text-terracotta">
      <path
        d="M2 4a2 2 0 0 1 2-2h5l2 2.5h9a2 2 0 0 1 2 2V16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z"
        fill="currentColor"
        fillOpacity="0.15"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
