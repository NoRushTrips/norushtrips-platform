import { cn } from "@norush/ui";

/**
 * The shared layer over every card photograph: a soft Ink fade at the top and bottom, so labels on
 * the image stay readable on any photo, and optionally a faint inner edge, so pale photos don't
 * melt into a white page. Place it after the image and before any labels. Colours live in
 * globals.css (--card-shade-*, --card-edge). Pair with the `card-photo` class on the image.
 */
export function CardPhotoShade({ edge = true }: { edge?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 rounded-[inherit]",
        "bg-[linear-gradient(to_bottom,var(--card-shade-top)_0%,transparent_32%,transparent_62%,var(--card-shade-bottom)_100%)]",
        edge && "shadow-[inset_0_0_0_1px_var(--card-edge)]",
      )}
    />
  );
}
