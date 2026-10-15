import { cn } from "../cn";

export type LogoTone = "ink" | "white";

export type LogoProps = {
  tone?: LogoTone;
  /** Hide the wordmark and show the nr monogram only. */
  markOnly?: boolean;
  className?: string;
};

/** The nr monogram (Bold) with a Terracotta dot — geometry matches brand/logo/*.svg. */
export function Monogram({ className }: { className?: string }) {
  return (
    <svg viewBox="8 20 134 78" aria-hidden="true" className={cn("h-7 w-auto", className)}>
      <g fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round">
        <path d="M14 92V50a24 24 0 0 1 48 0v42" />
        <path d="M86 92V50a24 24 0 0 1 24-24" />
      </g>
      <circle cx="132" cy="34" r="10" className="fill-terracotta" />
    </svg>
  );
}

/** Primary horizontal lockup: monogram + lowercase “no rush” wordmark. */
export function Logo({ tone = "ink", markOnly, className }: LogoProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-3",
        tone === "ink" ? "text-ink" : "text-white",
        className,
      )}
    >
      <Monogram />
      {markOnly ? (
        <span className="sr-only">NoRush</span>
      ) : (
        <span className="text-[1.375rem] leading-none tracking-[0.04em]">
          <span className="sr-only">NoRush — </span>
          <span aria-hidden="true">no rush</span>
        </span>
      )}
    </span>
  );
}
