"use client";

// Editable list of rows (route stops, itinerary days, notes, FAQs). The rows are submitted as JSON
// in a hidden input named `name`; errors use keys like "route.0.place".
import { useState } from "react";
import { cn } from "@norush/ui";
import type { MediaLibrary } from "@/lib/media-library";
import { inputClass } from "./fields";
import { MediaPicker } from "./MediaPicker";

export type RowColumn = {
  key: string;
  label: string;
  /**
   * "checkbox" stores "true" or ""; "select" stores the chosen option id; "suggest" is free text
   * that suggests `options` labels as you type; "image" picks from the media `library`.
   */
  kind?: "text" | "number" | "textarea" | "checkbox" | "select" | "suggest" | "image";
  /** Choices for a "select" column, or suggestions for a "suggest" column. */
  options?: { id: string; label: string }[];
  /** The media library, for an "image" column. */
  library?: MediaLibrary;
  hint?: string;
  /** Grid column span on wide screens, out of 12. */
  span?: number;
  placeholder?: string;
};

type Row = Record<string, string>;

export function RowsEditor({
  name,
  columns,
  initialRows,
  addLabel,
  errors = {},
  newRow,
}: {
  name: string;
  columns: RowColumn[];
  initialRows: Row[];
  addLabel: string;
  errors?: Record<string, string>;
  /** Values for a newly added row, given the current rows. */
  newRow?: (rows: Row[]) => Row;
}) {
  const empty = () => Object.fromEntries(columns.map((c) => [c.key, ""]));
  const [rows, setRows] = useState<Row[]>(initialRows);

  const update = (i: number, key: string, value: string) =>
    setRows((rs) => rs.map((r, j) => (j === i ? { ...r, [key]: value } : r)));
  const move = (i: number, by: number) =>
    setRows((rs) => {
      const next = [...rs];
      const [row] = next.splice(i, 1);
      next.splice(i + by, 0, row!);
      return next;
    });

  return (
    <div className="flex flex-col gap-3">
      <input type="hidden" name={name} value={JSON.stringify(rows)} />
      {rows.length === 0 && <p className="text-small text-dusk">Nothing added yet.</p>}
      <ol className="flex flex-col gap-3">
        {rows.map((row, i) => (
          <li
            key={i}
            className="flex flex-col gap-3 rounded-input border border-cloud bg-mist p-3 md:flex-row md:items-start"
          >
            <div className="grid flex-1 gap-3 md:grid-cols-12">
              {columns.map((col) => {
                const id = `${name}-${i}-${col.key}`;
                const error = errors[`${name}.${i}.${col.key}`];
                const common = {
                  id,
                  value: row[col.key] ?? "",
                  placeholder: col.placeholder,
                  "aria-invalid": error ? true : undefined,
                  className: inputClass,
                };
                if (col.kind === "image" && col.library) {
                  return (
                    <div
                      key={col.key}
                      className="flex flex-col gap-1"
                      style={{ gridColumn: `span ${col.span ?? 12} / span ${col.span ?? 12}` }}
                    >
                      <MediaPicker
                        // Remount when the row's value changes (rows can move up and down).
                        key={row[col.key] ?? ""}
                        label={col.label}
                        kind="image"
                        library={col.library}
                        defaultValue={row[col.key] || null}
                        hint={col.hint}
                        onChange={(value) => update(i, col.key, value)}
                      />
                      {error && <p className="text-small text-terracotta-deep">{error}</p>}
                    </div>
                  );
                }
                if (col.kind === "checkbox") {
                  return (
                    <label
                      key={col.key}
                      htmlFor={id}
                      className="flex items-center gap-2.5 text-small font-medium md:pt-7"
                      style={{ gridColumn: `span ${col.span ?? 12} / span ${col.span ?? 12}` }}
                    >
                      <input
                        id={id}
                        type="checkbox"
                        checked={row[col.key] === "true"}
                        onChange={(e) => update(i, col.key, e.target.checked ? "true" : "")}
                        className="size-4 accent-ink"
                      />
                      {col.label}
                    </label>
                  );
                }
                return (
                  <div
                    key={col.key}
                    className="flex flex-col gap-1"
                    style={{ gridColumn: `span ${col.span ?? 12} / span ${col.span ?? 12}` }}
                  >
                    <label htmlFor={id} className="text-small font-medium">
                      {col.label}
                    </label>
                    {col.kind === "select" ? (
                      <select {...common} onChange={(e) => update(i, col.key, e.target.value)}>
                        <option value="">— Choose —</option>
                        {col.options?.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    ) : col.kind === "suggest" ? (
                      <>
                        <input
                          type="text"
                          list={`${name}-${col.key}-options`}
                          {...common}
                          onChange={(e) => update(i, col.key, e.target.value)}
                        />
                        {i === 0 && (
                          <datalist id={`${name}-${col.key}-options`}>
                            {col.options?.map((o) => (
                              <option key={o.id} value={o.label} />
                            ))}
                          </datalist>
                        )}
                      </>
                    ) : col.kind === "textarea" ? (
                      <textarea
                        rows={2}
                        {...common}
                        onChange={(e) => update(i, col.key, e.target.value)}
                      />
                    ) : (
                      <input
                        type={col.kind === "number" ? "number" : "text"}
                        min={col.kind === "number" ? 1 : undefined}
                        {...common}
                        onChange={(e) => update(i, col.key, e.target.value)}
                      />
                    )}
                    {col.hint && <p className="text-small text-dusk">{col.hint}</p>}
                    {error && <p className="text-small text-terracotta-deep">{error}</p>}
                  </div>
                );
              })}
            </div>
            <div className="flex gap-1 md:flex-col md:pt-6">
              <RowButton
                label={`Move row ${i + 1} up`}
                disabled={i === 0}
                onClick={() => move(i, -1)}
              >
                ↑
              </RowButton>
              <RowButton
                label={`Move row ${i + 1} down`}
                disabled={i === rows.length - 1}
                onClick={() => move(i, 1)}
              >
                ↓
              </RowButton>
              <RowButton
                label={`Remove row ${i + 1}`}
                onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))}
              >
                ✕
              </RowButton>
            </div>
          </li>
        ))}
      </ol>
      <button
        type="button"
        onClick={() => setRows((rs) => [...rs, newRow ? newRow(rs) : empty()])}
        className="self-start rounded-button border-[1.5px] border-ink px-4 py-2 text-small font-medium hover:bg-ink hover:text-white"
      >
        + {addLabel}
      </button>
    </div>
  );
}

function RowButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex size-9 items-center justify-center rounded-input border border-cloud bg-white text-small",
        disabled ? "opacity-40" : "hover:border-ink",
      )}
    >
      {children}
    </button>
  );
}
