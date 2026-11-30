"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { Container } from "@norush/ui";
import type { HeroVideo as HeroVideoData } from "../journey/types";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** True when the visitor allows motion and is not saving data; false on the server. */
export function useMotionAllowed() {
  return useSyncExternalStore(subscribe, motionAllowed, () => false);
}

function motionAllowed() {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    ?.saveData;
  return !window.matchMedia(REDUCED_MOTION).matches && !saveData;
}

/**
 * Plays a hero video over the hero image, which stays as the poster, the largest paint and the
 * fallback. The video loads only after the page does, and not at all for visitors who prefer
 * reduced motion or have data saving on. A labelled control pauses it (WCAG 2.2.2).
 *
 * controls: "page" places the control on the page margins (full-screen hero; below the
 * navigation bar on small screens, level with the text's bottom on large ones); "card" places it
 * in the corner of the image card (split hero).
 */
export function HeroVideo({
  video,
  controls = "page",
}: {
  video: HeroVideoData;
  controls?: "page" | "card";
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const allowed = useMotionAllowed();
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);

  if (!allowed) return null;

  function toggle() {
    const el = ref.current;
    if (!el) return;
    if (el.paused) {
      void el.play();
      setPaused(false);
    } else {
      el.pause();
      setPaused(true);
    }
  }

  return (
    <>
      <video
        ref={ref}
        src={video.src}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-label={video.alt}
        onPlaying={() => setPlaying(true)}
        className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${
          playing ? "opacity-100" : "opacity-0"
        }`}
      />
      {playing &&
        (controls === "page" ? (
          <div className="pointer-events-none absolute inset-x-0 top-20 z-10 lg:top-auto lg:bottom-0">
            <Container className="flex justify-end lg:pb-20">
              <PlaybackButton paused={paused} onClick={toggle} />
            </Container>
          </div>
        ) : (
          <div className="absolute right-4 bottom-4 z-10">
            <PlaybackButton paused={paused} onClick={toggle} />
          </div>
        ))}
    </>
  );
}

/**
 * 44 px tall (WCAG 2.5.8 target size), icon plus a label that names the action. The pause icon is
 * white on Ink, never the Terracotta-on-Ink pause badge reserved for Plan Your Trip. Its focus
 * ring is white with a dark halo, so it shows on light and dark frames alike.
 */
export function PlaybackButton({ paused, onClick }: { paused: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="pointer-events-auto inline-flex h-11 items-center gap-2.5 rounded-button border border-white/40 bg-ink/80 pr-4 pl-3.5 text-small font-medium text-white backdrop-blur-sm transition-colors hover:bg-ink focus-visible:shadow-[0_0_0_6px_rgb(29_36_48/0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      {paused ? (
        <svg aria-hidden="true" viewBox="0 0 12 14" className="h-3.5 w-3">
          <path d="M1 1l10 6-10 6z" fill="currentColor" />
        </svg>
      ) : (
        <svg aria-hidden="true" viewBox="0 0 12 14" className="h-3.5 w-3">
          <path d="M1 1h3.5v12H1zM7.5 1H11v12H7.5z" fill="currentColor" />
        </svg>
      )}
      {paused ? "Play video" : "Pause video"}
    </button>
  );
}
