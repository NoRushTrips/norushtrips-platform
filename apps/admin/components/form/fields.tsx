// Form building blocks for admin editors. Uncontrolled inputs with labels, hints and errors.
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@norush/ui";

export const inputClass =
  "w-full rounded-input border-[1.5px] border-cloud bg-white px-3 py-2.5 text-body text-ink focus:border-ink aria-[invalid=true]:border-terracotta-deep";

type FieldShell = {
  label: string;
  name: string;
  hint?: string;
  error?: string;
  className?: string;
};

function Shell({
  label,
  name,
  hint,
  error,
  className,
  children,
}: FieldShell & { children: ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={name} className="text-small font-medium">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${name}-hint`} className="text-small text-dusk">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-error`} className="text-small text-terracotta-deep">
          {error}
        </p>
      )}
    </div>
  );
}

const describedBy = (name: string, hint?: string, error?: string) =>
  error ? `${name}-error` : hint ? `${name}-hint` : undefined;

export function TextField({
  label,
  name,
  hint,
  error,
  className,
  ...input
}: FieldShell & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Shell label={label} name={name} hint={hint} error={error} className={className}>
      <input
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(name, hint, error)}
        className={inputClass}
        {...input}
      />
    </Shell>
  );
}

export function TextAreaField({
  label,
  name,
  hint,
  error,
  className,
  rows = 4,
  ...textarea
}: FieldShell & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Shell label={label} name={name} hint={hint} error={error} className={className}>
      <textarea
        id={name}
        name={name}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(name, hint, error)}
        className={inputClass}
        {...textarea}
      />
    </Shell>
  );
}

export function SelectField({
  label,
  name,
  hint,
  error,
  className,
  options,
  emptyLabel,
  ...select
}: FieldShell &
  SelectHTMLAttributes<HTMLSelectElement> & {
    options: { id: string; label: string }[];
    emptyLabel?: string;
  }) {
  return (
    <Shell label={label} name={name} hint={hint} error={error} className={className}>
      <select
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(name, hint, error)}
        className={inputClass}
        {...select}
      >
        {emptyLabel !== undefined && <option value="">{emptyLabel}</option>}
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </Shell>
  );
}

export function CheckboxField({
  label,
  name,
  value,
  defaultChecked,
}: {
  label: string;
  name: string;
  value?: string;
  defaultChecked?: boolean;
}) {
  const id = value ? `${name}-${value}` : name;
  return (
    <label htmlFor={id} className="flex items-center gap-2.5 text-body">
      <input
        id={id}
        type="checkbox"
        name={name}
        value={value ?? "on"}
        defaultChecked={defaultChecked}
        className="size-4 accent-ink"
      />
      {label}
    </label>
  );
}

/** A titled group of fields. */
export function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="flex flex-col gap-5 rounded-card border border-cloud bg-white p-6">
      <legend className="sr-only">{title}</legend>
      <div className="flex flex-col gap-1">
        <h2 className="text-h3">{title}</h2>
        {description && <p className="text-small text-dusk">{description}</p>}
      </div>
      {children}
    </fieldset>
  );
}
