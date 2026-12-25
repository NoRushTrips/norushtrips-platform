"use client";

// The journey's photo gallery (owner decision, 23 December 2026: design D): one large photo with
// arrows, its caption and a count, and a row of thumbnails under it. Clicking the large photo opens
// it full screen, where the arrows, the keyboard and a swipe move through the photos. Nothing
// moves on its own.
import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { cn } from "@norush/ui";

export type GalleryPhoto = { src: string; alt: string; caption?: string };

function Arrow({
  direction,
  onClick,
  className,
}: {
  direction: "previous" | "next";
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "next" ? "Next photo" : "Previous photo"}
      className={cn(
        "grid size-11 place-items-center rounded-full bg-white/90 text-pine shadow-[0_6px_20px_-8px_rgb(14_30_30/0.5)] transition-colors hover:bg-yellow",
        className,
      )}
    >
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        aria-hidden="true"
        className={cn("size-5", direction === "previous" && "rotate-180")}
      >
        <path d="M4 10h12m-5-5 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

export function PhotoGallery({ photos }: { photos: GalleryPhoto[] }) {
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const thumbs = useRef<HTMLUListElement>(null);
  const touchX = useRef<number | null>(null);
  const count = photos.length;
  const photo = photos[index]!;

  const go = (step: number) => setIndex((i) => (i + step + count) % count);

  // Keep the current thumbnail in view in the row.
  useEffect(() => {
    const thumb = thumbs.current?.children[index] as HTMLElement | undefined;
    const row = thumbs.current;
    if (!thumb || !row) return;
    const left = thumb.offsetLeft - (row.clientWidth - thumb.clientWidth) / 2;
    row.scrollTo({ left, behavior: "smooth" });
  }, [index]);

  function open() {
    dialog.current?.showModal();
    document.documentElement.style.overflow = "hidden";
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
  }

  const swipe = {
    onTouchStart: (e: TouchEvent) => {
      touchX.current = e.touches[0]?.clientX ?? null;
    },
    onTouchEnd: (e: TouchEvent) => {
      const start = touchX.current;
      const end = e.changedTouches[0]?.clientX;
      touchX.current = null;
      if (start == null || end == null || Math.abs(end - start) < 40) return;
      go(end < start ? 1 : -1);
    },
  };

  return (
    <div className="flex flex-col gap-3" onKeyDown={onKey}>
      {/* The large photo. */}
      <div
        className="relative aspect-[4/3] overflow-hidden rounded-[1rem] bg-mist sm:aspect-[16/9] lg:aspect-auto lg:h-[clamp(340px,48svh,560px)]"
        {...swipe}
      >
        <button
          type="button"
          onClick={open}
          className="absolute inset-0 cursor-zoom-in"
          aria-label={`Open photo ${index + 1} of ${count} full screen`}
        >
          <Image
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(min-width: 1280px) 1180px, 100vw"
            unoptimized={photo.src.endsWith(".svg")}
            className="object-cover"
          />
        </button>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/60 to-transparent px-5 pt-16 pb-4 text-white md:px-7 md:pb-5">
          <p className="text-[0.9375rem] font-semibold">{photo.caption ?? ""}</p>
          <p aria-live="polite" className="shrink-0 text-[0.875rem] tabular-nums">
            {index + 1} / {count}
          </p>
        </div>
        <Arrow
          direction="previous"
          onClick={() => go(-1)}
          className="absolute top-1/2 left-3 -translate-y-1/2 md:left-5"
        />
        <Arrow
          direction="next"
          onClick={() => go(1)}
          className="absolute top-1/2 right-3 -translate-y-1/2 md:right-5"
        />
      </div>

      {/* The thumbnails. */}
      <ul
        ref={thumbs}
        className="flex gap-3 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {photos.map((p, i) => (
          <li key={p.src} className="shrink-0">
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1}${p.caption ? `: ${p.caption}` : ""}`}
              aria-current={i === index ? "true" : undefined}
              className={cn(
                "relative block h-16 w-24 overflow-hidden rounded-[0.625rem] bg-mist transition-opacity md:h-20 md:w-32",
                i === index
                  ? "ring-[3px] ring-yellow ring-offset-2"
                  : "opacity-60 hover:opacity-100",
              )}
            >
              <Image
                src={p.src}
                alt=""
                fill
                sizes="128px"
                unoptimized={p.src.endsWith(".svg")}
                className="object-cover"
              />
            </button>
          </li>
        ))}
      </ul>

      {/* Full screen. */}
      <dialog
        ref={dialog}
        aria-label="Photos"
        onClose={() => {
          document.documentElement.style.overflow = "";
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-[#0b1414] p-0 text-white backdrop:bg-black/80"
      >
        <div className="relative flex h-full flex-col" {...swipe}>
          <div className="flex items-center justify-between px-5 py-4 md:px-8">
            <p className="text-[0.875rem] tabular-nums">
              {index + 1} / {count}
            </p>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-semibold hover:bg-white/10"
            >
              Close
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
                className="size-4"
              >
                <path d="M5 5l10 10M15 5 5 15" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div className="relative min-h-0 flex-1">
            <Image
              key={photo.src}
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="100vw"
              unoptimized={photo.src.endsWith(".svg")}
              className="object-contain"
            />
            <Arrow
              direction="previous"
              onClick={() => go(-1)}
              className="absolute top-1/2 left-3 -translate-y-1/2 md:left-8"
            />
            <Arrow
              direction="next"
              onClick={() => go(1)}
              className="absolute top-1/2 right-3 -translate-y-1/2 md:right-8"
            />
          </div>
          <p className="min-h-14 px-5 py-4 text-center text-[0.9375rem] md:px-8">
            {photo.caption ?? ""}
          </p>
        </div>
      </dialog>
    </div>
  );
}
