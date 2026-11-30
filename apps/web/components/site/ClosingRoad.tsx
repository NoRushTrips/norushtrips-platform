"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The yellow road between the two halves of the closing section (docs/05 §6): it rises from the
 * bottom, bends once as the N, and runs off the top. It draws itself once when the section comes
 * into view; visitors who prefer reduced motion see it drawn.
 */
export function ClosingRoad() {
  const svg = useRef<SVGSVGElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <svg
      ref={svg}
      viewBox="0 0 520 820"
      fill="none"
      aria-hidden="true"
      className="absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2 overflow-visible lg:h-auto lg:w-full lg:max-w-[23.75rem]"
    >
      <path
        d="M60 860V300A100 100 0 0 1 260 300V520A100 100 0 0 0 460 520V-700"
        pathLength={1}
        stroke="var(--color-yellow)"
        strokeWidth={112}
        strokeDasharray={1}
        strokeDashoffset={drawn ? 0 : 1}
        className="transition-[stroke-dashoffset] delay-200 duration-[2800ms] ease-[cubic-bezier(.45,.05,.35,1)] motion-reduce:[stroke-dashoffset:0] motion-reduce:transition-none"
      />
    </svg>
  );
}
