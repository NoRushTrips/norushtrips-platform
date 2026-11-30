import { cn } from "@norush/ui";

/**
 * The road-N mark (docs/05 §2): a road that bends once, drawn as an N. Always yellow, on light and
 * dark grounds alike. Decorative: the link around the logo carries the accessible name.
 */
export function RoadMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 208 208"
      fill="none"
      stroke="currentColor"
      strokeWidth="48"
      aria-hidden="true"
      className={cn("size-[22px] shrink-0 text-yellow", className)}
    >
      <path d="M24 208V64A40 40 0 0 1 104 64V144A40 40 0 0 0 184 144V0" />
    </svg>
  );
}

export type BrandLogoTone = "ink" | "white";

/**
 * The V1 website lockup: the yellow road-N mark and the wordmark "NoRush Trips". Website only:
 * the admin keeps the shared nr monogram (packages/ui Logo).
 */
export function BrandLogo({ tone = "ink", className }: { tone?: BrandLogoTone; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 text-[1.125rem] leading-none tracking-[-0.04em]",
        tone === "ink" ? "text-ink" : "text-white",
        className,
      )}
    >
      <RoadMark />
      <span className="whitespace-nowrap">
        <span className="font-bold">NoRush</span> <span className="font-[500]">Trips</span>
      </span>
    </span>
  );
}
