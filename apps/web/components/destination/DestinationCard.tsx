import Image from "next/image";
import Link from "next/link";
import { Text, cn } from "@norush/ui";
import { CardPhotoShade } from "../site/CardPhotoShade";
import type { DestinationCardData } from "./types";

export type DestinationCardProps = {
  destination: DestinationCardData;
  imageSizes?: string;
  /** Heading level for the name: h2 when the cards sit directly under the page's h1. */
  headingAs?: "h2" | "h3";
  className?: string;
};

/** Destination card: tall image, name and one-line point of view. Data-driven. */
export function DestinationCard({
  destination,
  imageSizes = "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw",
  headingAs: HeadingTag = "h3",
  className,
}: DestinationCardProps) {
  const { image, journeyCount } = destination;
  return (
    <article className={cn("group relative flex flex-col gap-4", className)}>
      <div className="relative aspect-[3/4] overflow-hidden rounded-card bg-cloud">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={imageSizes}
          unoptimized={image.src.endsWith(".svg")}
          className="card-photo object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <CardPhotoShade />
        {journeyCount !== undefined && (
          // Frosted label on the photo; fills with Terracotta Deep on hover or keyboard focus.
          <span className="count-reveal absolute top-4 left-4 rounded-full bg-white/85 px-3.5 py-1.5 text-small font-medium text-terracotta-deep backdrop-blur-md transition-colors duration-300 group-focus-within:bg-terracotta-deep group-focus-within:text-white group-hover:bg-terracotta-deep group-hover:text-white">
            {journeyCount} {journeyCount === 1 ? "journey" : "journeys"}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <HeadingTag className="text-h3 font-light">
          <Link
            href={destination.hasPage ? `/destinations/${destination.slug}` : "/plan-your-trip"}
            className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-card focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-terracotta-deep"
          >
            {destination.name}
            {!destination.hasPage && <span className="sr-only">: plan a trip here</span>}
          </Link>
        </HeadingTag>
        <Text muted>{destination.summary}</Text>
      </div>
    </article>
  );
}
