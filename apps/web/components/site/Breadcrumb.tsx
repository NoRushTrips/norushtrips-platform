import Link from "next/link";

export type Crumb = { label: string; href?: string };

/** Breadcrumb (docs/05 §6): 14px dusk text with a small chevron between items. Home comes first. */
export function Breadcrumb({ items }: { items: Crumb[] }) {
  const all: Crumb[] = [{ label: "Home", href: "/" }, ...items];
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.875rem] text-dusk">
        {all.map((c, i) => {
          const last = i === all.length - 1;
          return (
            <li key={`${c.label}-${i}`} className="flex items-center gap-x-2.5">
              {i > 0 && (
                <svg aria-hidden="true" viewBox="0 0 6 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="h-2.5 w-1.5 opacity-60">
                  <path d="M1 1l4 4-4 4" />
                </svg>
              )}
              {c.href && !last ? (
                <Link href={c.href} className="inline-flex min-h-11 items-center transition-colors hover:text-ink">
                  {c.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className="inline-flex min-h-11 items-center">
                  {c.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
