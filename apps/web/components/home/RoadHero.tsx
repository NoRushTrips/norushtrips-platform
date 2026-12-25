"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { HeroVideo, JourneyImage } from "../journey/types";
import { PlaybackButton, useMotionAllowed } from "../site/HeroVideo";

/** The road-N mark's path (BrandLogo), in its 208 × 208 box. */
const ROAD = "M24 208V64A40 40 0 0 1 104 64V144A40 40 0 0 0 184 144V0";
const ROAD_LENGTH = 144 + 80 + 144 + Math.PI * 80;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/**
 * The home hero (docs/05 §7): "Unrushed trips." over a white screen with the road-N cut out of it
 * as a window onto the photograph. The road draws itself on arrival; scrolling walks through the
 * N until the photograph fills the screen and the closing statement appears over it. Visitors who
 * prefer reduced motion see the photograph and the statement, still.
 *
 * With a video chosen in the admin, it plays in the window over the photograph (which stays as the
 * poster and the fallback), with a pause control (WCAG 2.2.2) that appears once the photograph fills the screen, so it does
 * not sit over the white screen and the headline. It does not
 * load for visitors who prefer reduced motion or save data.
 */
export function RoadHero({
  image,
  video,
  intro,
  end,
}: {
  image: JourneyImage;
  video?: HeroVideo;
  /** Headline, line and actions shown over the white screen. */
  intro: ReactNode;
  /** Statement and actions shown over the photograph at the end. */
  end: ReactNode;
}) {
  const hero = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const endBox = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"pending" | "live" | "still">("pending");
  const film = useRef<HTMLVideoElement>(null);
  const motion = useMotionAllowed();
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  // The pause control shows only once the photograph fills the screen, not over the white one.
  const [full, setFull] = useState(false);
  const toggle = () => {
    const el = film.current;
    if (!el) return;
    if (el.paused) {
      void el.play();
      setPaused(false);
    } else {
      el.pause();
      setPaused(true);
    }
  };

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pick = () => setMode(reduce.matches ? "still" : "live");
    pick();
    reduce.addEventListener("change", pick);
    return () => reduce.removeEventListener("change", pick);
  }, []);

  useEffect(() => {
    if (mode !== "live") return;
    const section = hero.current;
    const cv = canvas.current;
    const cx = cv?.getContext("2d");
    if (!section || !cv || !cx) return;
    const road = new Path2D(ROAD);
    let W = 0;
    let H = 0;
    let D = 1;
    let box = { size: 200, y: 0 };
    let drawn = 0;
    let queued = false;
    let last = "";
    let frame = 0;
    let wasFull = false;

    const paint = () => {
      queued = false;
      const p = clamp(-section.getBoundingClientRect().top / Math.max(1, section.offsetHeight - H));
      const key = p.toFixed(4) + drawn.toFixed(3);
      if (key === last) return;
      last = key;
      const z = ease(span(p, 0.03, 0.68));
      if ((z >= 1) !== wasFull) {
        wasFull = z >= 1;
        setFull(wasFull);
      }
      const s0 = box.size / 208;
      const s1 = 1.14 * Math.max(W / 48, H / 78);
      const s = s0 * (s1 / s0) ** z;
      const y = box.y + (H / 2 - box.y) * ease(span(p, 0.03, 0.45));
      cx.setTransform(1, 0, 0, 1, 0, 0);
      cx.globalCompositeOperation = "source-over";
      cx.clearRect(0, 0, cv.width, cv.height);
      if (z < 1) {
        cx.fillStyle = "#fff";
        cx.fillRect(0, 0, cv.width, cv.height);
        cx.globalCompositeOperation = "destination-out";
        cx.setTransform(D * s, 0, 0, D * s, D * (W / 2 - 104 * s), D * (y - 104 * s));
        cx.lineWidth = 48;
        cx.setLineDash(drawn < 1 ? [ROAD_LENGTH * drawn, ROAD_LENGTH] : []);
        if (drawn > 0) cx.stroke(road);
      }
      const out = span(p, 0.02, 0.2);
      if (text.current) {
        text.current.style.opacity = String(1 - out);
        text.current.style.transform = `translateY(${-60 * out}px)`;
        text.current.style.visibility = out === 1 ? "hidden" : "";
      }
      const show = span(p, 0.68, 0.84);
      if (shade.current) shade.current.style.opacity = String(show);
      if (endBox.current) {
        endBox.current.style.opacity = String(show);
        endBox.current.style.transform = `translateY(${40 * (1 - ease(show))}px)`;
        endBox.current.style.visibility = show ? "visible" : "hidden";
      }
      if (photo.current) photo.current.style.transform = `scale(${1.12 - 0.12 * ease(p)})`;
    };

    const size = () => {
      D = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = W * D;
      cv.height = H * D;
      const t = text.current;
      const top = t ? t.offsetTop + t.offsetHeight : H * 0.4;
      const room = H - top;
      const s = Math.min(room - Math.max(56, H * 0.1), W * (W < 600 ? 0.76 : 0.62), 460);
      box = { size: Math.max(s, 120), y: top + room / 2 };
      last = "";
      paint();
    };
    const queue = () => {
      if (!queued) {
        queued = true;
        frame = requestAnimationFrame(paint);
      }
    };

    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", size);
    size();
    document.fonts?.ready.then(size);
    // The road draws itself over two seconds after arrival.
    const t0 = performance.now() + 250;
    const run = (t: number) => {
      drawn = ease(clamp((t - t0) / 2000));
      paint();
      if (drawn < 1) frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", size);
      cancelAnimationFrame(frame);
    };
  }, [mode]);

  if (mode === "still") {
    return (
      <>
        <section className="relative bg-white">
          <div className="mx-auto flex w-full max-w-page flex-col items-center gap-5 px-5 pt-14 pb-12 text-center md:px-8 lg:px-16 lg:pt-20">
            {intro}
          </div>
        </section>
        <section className="relative isolate flex min-h-[80svh] items-end overflow-hidden text-white">
          <Image src={image.src} alt={image.alt} fill sizes="100vw" className="-z-10 object-cover" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(6_18_18/0.86),transparent_70%)]" />
          <div data-tone="dark" className="mx-auto w-full max-w-page px-5 pt-[30svh] pb-[8svh] md:px-8 lg:px-16">
            {end}
          </div>
        </section>
      </>
    );
  }

  return (
    // Under the navigation bar: the stage fills the screen from its top edge.
    <section ref={hero} aria-label="Unrushed trips" className="relative -mt-16 h-[320svh] lg:-mt-[4.5rem]">
      <div className="sticky top-0 h-svh overflow-hidden bg-white">
        <div ref={photo} className={`absolute inset-0 transition-opacity duration-300 ${mode === "live" ? "opacity-100" : "opacity-0"}`}>
          <Image src={image.src} alt="" fill priority sizes="100vw" className="object-cover" />
          {video && motion && mode === "live" && (
            <video
              ref={film}
              src={video.src}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-hidden="true"
              onPlaying={() => setPlaying(true)}
              className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${playing ? "opacity-100" : "opacity-0"}`}
            />
          )}
        </div>
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
        <div
          ref={shade}
          aria-hidden="true"
          // Deeper where the words sit on phones, where they cover more of the photo.
          className="absolute inset-0 bg-[linear-gradient(to_top,rgb(6_18_18/0.88),rgb(6_18_18/0.42)_50%,rgb(6_18_18/0.1)_78%,rgb(6_18_18/0.1))] opacity-0 max-sm:bg-[linear-gradient(to_top,rgb(6_18_18/0.92),rgb(6_18_18/0.7)_38%,rgb(6_18_18/0.18)_68%,rgb(6_18_18/0.05))]"
        />
        <div
          ref={text}
          className="absolute inset-x-0 top-[calc(4rem+clamp(1.75rem,7.5vh,5.25rem))] flex flex-col items-center gap-4 px-5 text-center lg:top-[calc(4.5rem+clamp(1.75rem,7.5vh,5.25rem))]"
        >
          {intro}
        </div>
        <div ref={endBox} data-tone="dark" className="invisible absolute inset-x-0 bottom-[clamp(2.5rem,9vh,6rem)] text-white opacity-0 max-md:bottom-[calc(clamp(1.5rem,5vh,3rem)+var(--tab-bar-h,4.5rem))]">
          <div className="mx-auto w-full max-w-page px-5 md:px-8 lg:px-16">{end}</div>
        </div>
        {playing && (
          <div
            className={`absolute top-[5rem] right-5 z-20 transition-opacity duration-500 md:right-8 lg:top-[5.5rem] lg:right-16 ${full ? "opacity-100" : "invisible opacity-0"}`}
          >
            <PlaybackButton paused={paused} onClick={toggle} />
          </div>
        )}
        {/* The photograph's description, for screen readers (the image itself is decorative here). */}
        <p className="sr-only">{video?.alt || image.alt}</p>
      </div>
    </section>
  );
}
