"use client";

import { useActionState, useEffect, useState } from "react";
import { MAX_ALT_TEXT, MEDIA_TYPES } from "@norush/domain";
import { Button } from "@norush/ui";
import { FormSection, TextAreaField, TextField } from "@/components/form/fields";
import { useSubmitWithoutReset } from "@/components/form/useSubmitWithoutReset";
import type { FormState } from "@/lib/forms";
import { uploadImageAction } from "./actions";

type Preview = { url: string; width: number; height: number };

export function UploadForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(uploadImageAction, {});
  const onSubmit = useSubmitWithoutReset(action);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const e = state.errors ?? {};

  // Free the previous preview's object URL when it changes or the form unmounts.
  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview.url);
  }, [preview]);

  function choose(file: File | undefined) {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => setPreview({ url, width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => setPreview(null);
    img.src = url;
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormSection
        title="Upload an image"
        description="JPEG, PNG, WebP or AVIF, up to 10 MB. Landscape images at least 2000 px wide work best for heroes."
      >
        <div className="flex flex-col gap-1.5">
          <span id="file-label" className="text-small font-medium">
            Image
          </span>
          {/* The native picker is visually hidden: its browser-drawn "No file chosen" text confused
              editors (ADR-013). The label below acts as the button; the input stays keyboard-focusable. */}
          <div className="flex items-center gap-4">
            <input
              id="file"
              name="file"
              type="file"
              accept={Object.keys(MEDIA_TYPES).join(",")}
              required
              aria-labelledby="file-label"
              aria-invalid={e.file ? true : undefined}
              onChange={(event) => {
                const file = event.target.files?.[0];
                setFileName(file?.name ?? null);
                choose(file);
              }}
              className="peer sr-only"
            />
            <label
              htmlFor="file"
              className="cursor-pointer rounded-button border-[1.5px] border-ink bg-white px-4 py-2 text-small font-medium peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink"
            >
              {fileName ? "Change image" : "Choose image"}
            </label>
            {fileName && <span className="text-small text-dusk break-all">{fileName}</span>}
          </div>
          {e.file && <p className="text-small text-terracotta-deep">{e.file}</p>}
        </div>
        {preview && (
          <div className="flex flex-col gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- local preview of a chosen file */}
            <img
              src={preview.url}
              alt=""
              className="max-h-72 w-auto self-start rounded-input border border-cloud"
            />
            <p className="text-small text-dusk">
              {preview.width} × {preview.height} px
            </p>
          </div>
        )}
        <input type="hidden" name="width" value={preview?.width ?? ""} />
        <input type="hidden" name="height" value={preview?.height ?? ""} />
        <TextAreaField
          label="Alt text"
          name="altText"
          rows={2}
          maxLength={MAX_ALT_TEXT}
          hint="Describe what the image shows, e.g. Morning mist over tea gardens near Munnar."
          error={e.altText}
          required
        />
        <TextField label="Credit" name="credit" hint="Optional. Photographer or source." />
      </FormSection>
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={pending}>
          {pending ? "Uploading…" : "Upload image"}
        </Button>
        {state.message && !state.ok && (
          <p role="alert" className="text-small text-terracotta-deep">
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
