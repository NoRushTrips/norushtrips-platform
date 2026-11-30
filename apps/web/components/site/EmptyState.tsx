import { PrimaryCta } from "./Cta";

/** Shown where a list has nothing to show yet; always offers Plan your trip as the next step. */
export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col items-start gap-3 border-t border-cloud pt-6">
      <p className="text-[1.1875rem] font-bold tracking-[-0.02em]">{title}</p>
      <p className="max-w-[40em] text-body text-ink">{text}</p>
      <div className="mt-2">
        <PrimaryCta />
      </div>
    </div>
  );
}
