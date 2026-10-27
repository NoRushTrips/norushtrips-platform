import { FactIcon, type FactIconName } from "./FactIcon";

export type Fact = { icon: FactIconName; label: string; value: string | undefined };

/**
 * The "About This …" card at the top of a detail page: key facts at a glance. Compact (owner
 * decision, 26 October 2026): a small uppercase heading (no rule before it) and the facts in one row on large screens,
 * separated by thin rules, with Terracotta icons; a 2- or 3-column grid on smaller screens.
 * Facts without a value are left out.
 */
export function FactCard({ id, title, facts }: { id: string; title: string; facts: Fact[] }) {
  return (
    <section
      aria-labelledby={id}
      className="surface-card flex flex-col gap-5 px-5 py-5 md:px-7 md:py-6"
    >
      <h2 id={id} className="text-eyebrow font-medium tracking-[0.16em] text-dusk uppercase">
        {title}
      </h2>
      <dl className="grid grid-cols-2 gap-x-5 gap-y-5 sm:grid-cols-3 xl:auto-cols-fr xl:grid-flow-col xl:grid-cols-none xl:gap-x-0">
        {facts
          .filter((f) => f.value)
          .map((f) => (
            <div
              key={f.label}
              className="flex min-w-0 flex-col gap-1 xl:border-l xl:border-cloud xl:px-5 xl:first:border-l-0 xl:first:pl-0 xl:last:pr-0"
            >
              <dt className="flex items-center gap-2 text-small text-dusk">
                <FactIcon name={f.icon} className="size-[1.125rem] shrink-0 text-terracotta" />
                {f.label}
              </dt>
              <dd className="text-body leading-snug font-medium text-ink">{f.value}</dd>
            </div>
          ))}
      </dl>
    </section>
  );
}
