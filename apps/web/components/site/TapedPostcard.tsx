import Image from "next/image";
import { cn } from "@norush/ui";

/**
 * A taped postcard (docs/05 §5): a photograph in a white frame, slightly turned, held by a strip of
 * tape, with a handwritten caption. Used by Our philosophy and a destination's Overview.
 * `className` sets its width and margins.
 */
export function TapedPostcard({
  image,
  caption,
  sizes,
  shape = "portrait",
  className,
}: {
  image: { src: string; alt: string };
  caption: string;
  sizes: string;
  shape?: "portrait" | "square";
  className?: string;
}) {
  return (
    <figure
      className={cn(
        "relative w-full rotate-2 bg-white p-3.5 pb-16 shadow-[0_14px_36px_rgb(14_30_30/0.16)]",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="absolute -top-4 left-1/2 z-10 h-[2.125rem] w-[7.5rem] -translate-x-1/2 -rotate-4 bg-[rgb(232_224_204/0.85)]"
      />
      <div
        className={cn(
          "relative overflow-hidden",
          shape === "square" ? "aspect-square" : "aspect-[4/5]",
        )}
      >
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          unoptimized={image.src.endsWith(".svg")}
          className="object-cover"
        />
      </div>
      <figcaption className="absolute bottom-4 left-5 font-hand text-[1.875rem] leading-none text-pine">
        {caption}
      </figcaption>
    </figure>
  );
}
