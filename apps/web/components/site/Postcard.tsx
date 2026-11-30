import Image from "next/image";
import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@norush/ui";
import type { JourneyImage } from "../journey/types";

/**
 * A postcard card (docs/05 §6): the photograph inset in a white card, a name in handwriting, one
 * small line, and a yellow "+". The card lifts on hover and the "+" turns. Used for journeys and
 * destinations alike.
 */
export function Postcard({
  href,
  image,
  name,
  line,
  label,
  headingAs: Heading = "h3",
  sizes = "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 90vw",
  className,
}: {
  href: ComponentProps<typeof Link>["href"];
  image: JourneyImage;
  /** In handwriting, e.g. the country. */
  name: string;
  /** The small line under it. */
  line: string;
  /** Extra words for screen readers, after the line. */
  label?: string;
  headingAs?: "h2" | "h3";
  sizes?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative block aspect-[3/4.3] rounded-[3px] bg-white text-ink shadow-[0_10px_28px_rgb(14_30_30/0.12)] transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_36px_-14px_rgb(255_197_51/0.45)] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className,
      )}
    >
      <span className="absolute inset-x-3 top-3 bottom-[5.5rem] overflow-hidden bg-mist">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          unoptimized={image.src.endsWith(".svg")}
          className="object-cover"
        />
      </span>
      <span className="absolute right-[4.25rem] bottom-3.5 left-[1.125rem] grid gap-0.5">
        {/* Long names are set smaller so they stay on one line above the small line. */}
        <span className={`truncate font-hand leading-none ${name.length > 12 ? "text-[1.5rem]" : "text-[2rem]"}`}>
          {name}
        </span>
        <Heading className="truncate text-[0.84375rem] font-normal text-dusk">
          {line}
          {label && <span className="sr-only">{label}</span>}
        </Heading>
      </span>
      <span
        aria-hidden="true"
        className="absolute right-4 bottom-[1.125rem] flex size-10 items-center justify-center rounded-full bg-yellow text-pine transition-[rotate,background-color,color] duration-300 group-hover:rotate-90 group-hover:bg-pine group-hover:text-white motion-reduce:transition-none"
      >
        <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="size-[1.125rem]">
          <path d="M9 2v14M2 9h14" />
        </svg>
      </span>
    </Link>
  );
}
