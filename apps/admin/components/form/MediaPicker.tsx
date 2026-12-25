"use client";

import { useId, useRef, useState } from "react";
import type { MediaKind } from "@norush/domain";
import type { MediaPickerItem } from "@norush/database";
import { cn } from "@norush/ui";
import { childFolders, folderPath, folderTrail, type MediaLibrary } from "@/lib/media-library";

/**
 * Chooses an image or video from the media library: shows the current choice, and opens a dialog
 * to browse folders, search by description, or clear it. Submits the chosen id under `name`.
 */
export function MediaPicker({
  label,
  name,
  kind,
  library,
  defaultValue,
  hint,
  onChange,
}: {
  label: string;
  /** Submitted as a hidden input with this name; leave out when `onChange` keeps the value. */
  name?: string;
  kind: MediaKind;
  library: MediaLibrary;
  defaultValue: string | null;
  hint?: string;
  /** Called with the chosen id ("" when removed), e.g. by a RowsEditor row. */
  onChange?: (id: string) => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [value, setValue] = useState(defaultValue ?? "");
  const [open, setOpen] = useState(false);
  const items = library.items.filter((item) => item.kind === kind);
  const selected = items.find((item) => item.id === value);
  const noun = kind === "video" ? "video" : "image";

  function show() {
    setOpen(true);
    dialog.current?.showModal();
  }

  function choose(next: string) {
    // Tell the form something changed (a hidden input fires no event of its own).
    if (input.current) {
      input.current.value = next;
      input.current.dispatchEvent(new Event("input", { bubbles: true }));
    }
    setValue(next);
    onChange?.(next);
    dialog.current?.close();
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span id={`${id}-label`} className="text-small font-medium">
        {label}
      </span>
      {name && <input ref={input} type="hidden" name={name} value={value} />}
      <div className="flex items-center gap-3 rounded-input border border-cloud bg-white p-2">
        <Thumb item={selected} className="h-14 w-20 shrink-0 rounded-[8px]" />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-body">{selected?.alt ?? `No ${noun} chosen`}</span>
          {selected && (
            <span className="truncate text-small text-dusk">
              {folderPath(library.folders, selected.folderId) || "Top level"}
              {!selected.uploaded && " · bundled"}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={show}
          aria-describedby={`${id}-label`}
          className="shrink-0 rounded-button border-[1.5px] border-ink px-3.5 py-2 text-small font-medium hover:bg-ink hover:text-white"
        >
          {selected ? "Change" : "Choose"}
        </button>
        {selected && (
          <button
            type="button"
            onClick={() => choose("")}
            aria-describedby={`${id}-label`}
            className="shrink-0 px-2 py-2 text-small text-dusk hover:text-ink"
          >
            Remove
          </button>
        )}
      </div>
      {hint && <p className="text-small text-dusk">{hint}</p>}

      <dialog
        ref={dialog}
        aria-labelledby={`${id}-title`}
        onClose={() => setOpen(false)}
        // A click on the dimmed backdrop (the dialog element itself) closes it.
        onClick={(event) => event.target === dialog.current && dialog.current?.close()}
        className="m-auto max-h-[85vh] w-[min(60rem,calc(100vw-2rem))] rounded-card bg-mist p-0 text-ink backdrop:bg-ink/50"
      >
        {open && (
          <Browser
            titleId={`${id}-title`}
            noun={noun}
            library={library}
            items={items}
            value={value}
            startFolder={selected?.folderId ?? null}
            onChoose={choose}
            onClose={() => dialog.current?.close()}
          />
        )}
      </dialog>
    </div>
  );
}

function Browser({
  titleId,
  noun,
  library,
  items,
  value,
  startFolder,
  onChoose,
  onClose,
}: {
  titleId: string;
  noun: string;
  library: MediaLibrary;
  items: MediaPickerItem[];
  value: string;
  startFolder: string | null;
  onChoose: (id: string) => void;
  onClose: () => void;
}) {
  const [folder, setFolder] = useState<string | null>(startFolder);
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const trail = folderTrail(library.folders, folder);
  const subfolders = q ? [] : childFolders(library.folders, folder);
  const shown = q
    ? items.filter((item) => item.alt.toLowerCase().includes(q))
    : items.filter((item) => item.folderId === folder);
  const countIn = (id: string) => items.filter((item) => item.folderId === id).length;

  return (
    <div className="flex max-h-[85vh] flex-col">
      <div className="flex flex-col gap-4 border-b border-cloud bg-white px-5 py-4">
        <div className="flex items-center justify-between gap-4">
          <h2 id={titleId} className="text-h3">
            Choose {noun === "video" ? "a video" : "an image"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-1 text-small text-dusk hover:text-ink"
          >
            Close
          </button>
        </div>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          // Enter must not submit the page's form around the dialog.
          onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
          placeholder={`Search all ${noun}s by description`}
          aria-label={`Search ${noun}s`}
          className="h-11 rounded-input border border-cloud bg-white px-3 text-body"
        />
        {!q && (
          <nav aria-label="Folders">
            <ol className="flex flex-wrap items-center gap-2 text-body">
              <li>
                <Crumb current={folder === null} onClick={() => setFolder(null)}>
                  All media
                </Crumb>
              </li>
              {trail.map((f, i) => (
                <li key={f.id} className="flex items-center gap-2">
                  <span aria-hidden="true" className="text-dusk">
                    /
                  </span>
                  <Crumb current={i === trail.length - 1} onClick={() => setFolder(f.id)}>
                    {f.name}
                  </Crumb>
                </li>
              ))}
            </ol>
          </nav>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {subfolders.map((f) => (
            <li key={f.id}>
              <button
                type="button"
                onClick={() => setFolder(f.id)}
                className="flex w-full items-center gap-3 rounded-card border border-cloud bg-white p-3 text-left hover:border-ink"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 20"
                  className="h-5 w-6 shrink-0 text-terracotta"
                >
                  <path
                    d="M2 4a2 2 0 0 1 2-2h5l2 2.5h9a2 2 0 0 1 2 2V16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z"
                    fill="currentColor"
                    fillOpacity="0.15"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-body font-medium">{f.name}</span>
                  <span className="text-small text-dusk">
                    {countIn(f.id)} {noun}
                    {countIn(f.id) === 1 ? "" : "s"}
                  </span>
                </span>
              </button>
            </li>
          ))}
          {shown.map((item) => {
            const isSelected = item.id === value;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onChoose(item.id)}
                  aria-current={isSelected ? "true" : undefined}
                  className={cn(
                    "flex w-full flex-col overflow-hidden rounded-card border bg-white text-left hover:border-ink",
                    isSelected ? "border-terracotta ring-2 ring-terracotta" : "border-cloud",
                  )}
                >
                  <Thumb item={item} className="aspect-[4/3] w-full" />
                  <span className="flex flex-col gap-0.5 p-2.5">
                    <span className="line-clamp-2 text-small">{item.alt}</span>
                    {q && (
                      <span className="truncate text-small text-dusk">
                        {folderPath(library.folders, item.folderId) || "Top level"}
                      </span>
                    )}
                    {isSelected && <span className="text-small text-terracotta-deep">Chosen</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {subfolders.length === 0 && shown.length === 0 && (
          <p className="text-body text-dusk">
            {q ? `No ${noun}s match “${query.trim()}”.` : `No ${noun}s in this folder.`}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-cloud bg-white px-5 py-3">
        <button
          type="button"
          onClick={() => onChoose("")}
          className="text-small text-dusk underline-offset-4 hover:text-ink hover:underline"
        >
          Use no {noun}
        </button>
        <a
          href="/media"
          target="_blank"
          className="text-small text-dusk underline-offset-4 hover:text-ink hover:underline"
        >
          Upload in Media (opens a new tab)
        </a>
      </div>
    </div>
  );
}

function Crumb({
  current,
  onClick,
  children,
}: {
  current: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return current ? (
    <span aria-current="location" className="font-medium">
      {children}
    </span>
  ) : (
    <button type="button" onClick={onClick} className="text-dusk hover:text-ink">
      {children}
    </button>
  );
}

function Thumb({ item, className }: { item?: MediaPickerItem; className: string }) {
  if (!item?.src) return <span aria-hidden="true" className={cn("bg-mist", className)} />;
  return item.kind === "video" ? (
    <video
      src={item.src}
      muted
      playsInline
      preload="metadata"
      aria-hidden="true"
      className={cn("bg-mist object-cover", className)}
    />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element -- admin thumbnail; sources vary
    <img src={item.src} alt="" loading="lazy" className={cn("bg-mist object-cover", className)} />
  );
}
