"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ACCEPTED_MEDIA_TYPES,
  MAX_ALT_TEXT,
  MAX_UPLOAD_FILES,
  validateMediaDetails,
  validateMediaFile,
  type FieldErrors,
  type MediaKind,
} from "@norush/domain";
import { Button } from "@norush/ui";
import { FormSection, TextAreaField, TextField } from "@/components/form/fields";
import { finishUploadAction, startUploadAction } from "./actions";

type Status = "ready" | "uploading" | "processing" | "failed";

type Item = {
  key: string;
  file: File;
  kind: MediaKind | null;
  url: string;
  width: number | null;
  height: number | null;
  altText: string;
  credit: string;
  status: Status;
  errors: FieldErrors;
  message?: string;
};

const STATUS_TEXT: Partial<Record<Status, string>> = {
  uploading: "Uploading…",
  processing: "Saving…",
};

/** Several images or videos at once, into the folder being viewed; each needs its own alt text. */
export function UploadForm({
  folderId,
  folderName,
}: {
  folderId: string | null;
  /** Full path, e.g. "Japan / Kyoto"; null for the top level. */
  folderName: string | null;
}) {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const latest = useRef(items);
  useEffect(() => {
    latest.current = items;
  }, [items]);

  // Free the previews' object URLs when the form unmounts.
  useEffect(() => () => latest.current.forEach((item) => URL.revokeObjectURL(item.url)), []);

  const update = (key: string, change: Partial<Item>) =>
    setItems((all) => all.map((item) => (item.key === key ? { ...item, ...change } : item)));

  const remove = (key: string) =>
    setItems((all) => {
      const item = all.find((i) => i.key === key);
      if (item) URL.revokeObjectURL(item.url);
      return all.filter((i) => i.key !== key);
    });

  function choose(files: FileList | null) {
    if (!files) return;
    const room = MAX_UPLOAD_FILES - items.length;
    const chosen = Array.from(files).slice(0, Math.max(room, 0));
    setNotice(files.length > chosen.length ? `Up to ${MAX_UPLOAD_FILES} files at a time.` : "");
    const added = chosen.map((file): Item => {
      const checked = validateMediaFile({ type: file.type, size: file.size });
      return {
        key: crypto.randomUUID(),
        file,
        kind: checked.ok ? checked.value.kind : null,
        url: URL.createObjectURL(file),
        width: null,
        height: null,
        altText: "",
        credit: "",
        status: "ready",
        errors: checked.ok ? {} : checked.errors,
      };
    });
    setItems((all) => [...all, ...added]);
    added.forEach(measure);
  }

  function measure(item: Item) {
    const done = (width: number, height: number) =>
      width > 0 && height > 0 && update(item.key, { width, height });
    if (item.kind === "image") {
      const img = new window.Image();
      img.onload = () => done(img.naturalWidth, img.naturalHeight);
      img.src = item.url;
    } else if (item.kind === "video") {
      const video = document.createElement("video");
      video.preload = "metadata";
      video.onloadedmetadata = () => done(video.videoWidth, video.videoHeight);
      video.src = item.url;
    }
  }

  async function upload(item: Item): Promise<boolean> {
    const file = { type: item.file.type, size: item.file.size };
    update(item.key, { status: "uploading", errors: {}, message: undefined });
    const started = await startUploadAction(file);
    if (!started.ok || !started.path || !started.signedUrl) {
      update(item.key, {
        status: "failed",
        errors: started.errors ?? {},
        message: started.message,
      });
      return false;
    }
    const put = await fetch(started.signedUrl, {
      method: "PUT",
      headers: { "content-type": item.file.type },
      body: item.file,
    }).catch(() => undefined);
    if (!put?.ok) {
      update(item.key, { status: "failed", message: "The upload did not finish. Try again." });
      return false;
    }
    update(item.key, { status: "processing" });
    const finished = await finishUploadAction({
      ...file,
      path: started.path,
      altText: item.altText,
      credit: item.credit,
      folderId: folderId ?? "",
      width: String(item.width ?? ""),
      height: String(item.height ?? ""),
    });
    if (!finished.ok) {
      update(item.key, {
        status: "failed",
        errors: finished.errors ?? {},
        message: finished.message,
      });
      return false;
    }
    remove(item.key);
    return true;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Check every file first, so nothing uploads while another still needs fixing.
    let ready = true;
    for (const item of items) {
      const file = validateMediaFile({ type: item.file.type, size: item.file.size });
      const details = validateMediaDetails(item);
      const errors = { ...(file.ok ? {} : file.errors), ...(details.ok ? {} : details.errors) };
      if (Object.keys(errors).length > 0) {
        ready = false;
        update(item.key, { status: "failed", errors, message: undefined });
      }
    }
    if (!ready) {
      setNotice("Please fix the highlighted files.");
      return;
    }

    setBusy(true);
    setNotice("");
    let uploaded = 0;
    for (const item of items) if (await upload(item)) uploaded += 1;
    setBusy(false);
    const failed = items.length - uploaded;
    setNotice(
      [
        uploaded > 0 && `Uploaded ${uploaded} ${uploaded === 1 ? "file" : "files"}.`,
        failed > 0 && `${failed} could not be uploaded; see below.`,
      ]
        .filter(Boolean)
        .join(" "),
    );
    if (uploaded > 0) router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormSection
        title={folderName ? `Upload into ${folderName}` : "Upload images and videos"}
        description="Images: JPEG, PNG, WebP or AVIF up to 10 MB, saved as WebP (longest side 2560 px). Videos: MP4 or WebM up to 50 MB; compress them before uploading. Landscape works best for heroes."
      >
        <div className="flex flex-wrap items-center gap-4">
          {/* The native picker is visually hidden: its browser-drawn "No file chosen" text
              confused editors (ADR-013). The label acts as the button; the input stays focusable. */}
          <input
            id="files"
            type="file"
            multiple
            accept={ACCEPTED_MEDIA_TYPES.join(",")}
            disabled={busy || items.length >= MAX_UPLOAD_FILES}
            onChange={(event) => {
              choose(event.target.files);
              event.target.value = "";
            }}
            className="peer sr-only"
          />
          <label
            htmlFor="files"
            className="cursor-pointer rounded-button border-[1.5px] border-ink bg-white px-4 py-2 text-small font-medium peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
          >
            {items.length > 0 ? "Add more files" : "Choose files"}
          </label>
          {items.length > 0 && (
            <span className="text-small text-dusk">
              {items.length} of up to {MAX_UPLOAD_FILES} files
            </span>
          )}
        </div>

        {items.length > 0 && (
          <ul className="flex flex-col gap-4">
            {items.map((item, i) => (
              <UploadRow
                key={item.key}
                item={item}
                index={i}
                disabled={busy}
                onChange={(change) => update(item.key, { ...change, status: "ready" })}
                onRemove={() => remove(item.key)}
              />
            ))}
          </ul>
        )}
      </FormSection>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={busy || items.length === 0}>
          {busy
            ? "Uploading…"
            : `Upload ${items.length > 1 ? `${items.length} files` : items.length === 1 ? "file" : ""}`}
        </Button>
        <p role="status" className="text-small text-dusk">
          {notice}
        </p>
      </div>
    </form>
  );
}

function UploadRow({
  item,
  index,
  disabled,
  onChange,
  onRemove,
}: {
  item: Item;
  index: number;
  disabled: boolean;
  onChange: (change: Partial<Pick<Item, "altText" | "credit">>) => void;
  onRemove: () => void;
}) {
  const working = item.status === "uploading" || item.status === "processing";
  const size = `${(item.file.size / (1024 * 1024)).toFixed(1)} MB`;

  return (
    <li className="grid gap-4 rounded-card border border-cloud bg-white p-4 sm:grid-cols-[10rem_1fr]">
      <div className="relative aspect-[4/3] overflow-hidden rounded-input bg-mist">
        {item.kind === "image" && (
          // eslint-disable-next-line @next/next/no-img-element -- local preview of a chosen file
          <img src={item.url} alt="" className="size-full object-cover" />
        )}
        {item.kind === "video" && (
          <video
            src={item.url}
            muted
            playsInline
            preload="metadata"
            className="size-full object-cover"
          />
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="min-w-0 text-small break-all">
            <span className="font-medium">{item.file.name}</span>
            <span className="text-dusk">
              {" · "}
              {item.kind === "video" ? "Video" : "Image"} · {size}
              {item.width && item.height ? ` · ${item.width} × ${item.height} px` : ""}
            </span>
          </p>
          {working ? (
            <span className="text-small text-dusk">{STATUS_TEXT[item.status]}</span>
          ) : (
            <button
              type="button"
              onClick={onRemove}
              disabled={disabled}
              className="text-small text-dusk underline-offset-4 hover:text-ink hover:underline"
            >
              Remove
            </button>
          )}
        </div>
        {item.errors.file && <p className="text-small text-terracotta-deep">{item.errors.file}</p>}
        {item.kind && (
          <>
            <TextAreaField
              label={item.kind === "video" ? "Description" : "Alt text"}
              name={`altText-${index}`}
              rows={2}
              maxLength={MAX_ALT_TEXT}
              value={item.altText}
              onChange={(event) => onChange({ altText: event.target.value })}
              hint={
                item.kind === "video"
                  ? "What the video shows, e.g. Slow pan across rice terraces at dawn."
                  : "What the image shows, e.g. Morning mist over tea gardens near Munnar."
              }
              error={item.errors.altText}
              disabled={disabled}
              required
            />
            <TextField
              label="Credit"
              name={`credit-${index}`}
              value={item.credit}
              onChange={(event) => onChange({ credit: event.target.value })}
              hint="Optional. Photographer or source."
              disabled={disabled}
            />
          </>
        )}
        {item.message && !item.errors.file && (
          <p role="alert" className="text-small text-terracotta-deep">
            {item.message}
          </p>
        )}
      </div>
    </li>
  );
}
