import Image from "next/image";
import type { ReactNode } from "react";
import type { JourneyImage } from "../journey/types";

/**
 * A card in the home page's white postcard frame (owner decision, 17 December 2026): the photo with
 * an optional white pill on it, the name in handwriting, then its text. `image="blank"` keeps an
 * empty photo area; without an image there is none. Not a link, so no hover effect. A list item.
 */
export function PhotoCard({
  image,
  pill,
  title,
  text,
  sizes,
  children,
}: {
  image?: JourneyImage | "blank";
  pill?: string;
  title: string;
  text: string;
  sizes?: string;
  /** Pinned to the foot of the card. */
  children?: ReactNode;
}) {
  return (
    <li className="flex flex-col rounded-[3px] bg-white p-3 shadow-[0_10px_28px_rgb(14_30_30/0.12)]">
      {image && (
        <div className="relative aspect-[4/3.2] overflow-hidden bg-mist">
          {image !== "blank" && (
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes={sizes}
              unoptimized={image.src.endsWith(".svg")}
              className="object-cover"
            />
          )}
          {pill && (
            <span className="absolute top-3 left-3 rounded-full bg-white/92 px-3 py-1 text-[0.8125rem] font-semibold text-pine">
              {pill}
            </span>
          )}
        </div>
      )}
      <div className="flex flex-1 flex-col px-1.5 pt-3 pb-2">
        <h3 className="font-hand text-[2rem] leading-[1.02] font-normal text-balance">{title}</h3>
        <p className="mt-1.5 text-[0.9375rem] leading-[1.5]">{text}</p>
        {children}
      </div>
    </li>
  );
}
