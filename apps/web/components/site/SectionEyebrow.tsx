"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@norush/ui";

/**
 * The small label over a section's headline (owner decision, 30 November 2026: option H6): dark
 * green capitals marked with a yellow highlighter stroke across their lower half. The stroke draws
 * itself from left to right once, when the label comes into view; visitors who prefer reduced
 * motion, and the page before it hydrates, see it drawn.
 */
export function SectionEyebrow({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  // "idle" until the script runs, so the stroke shows on the first paint and without script.
  const [state, setState] = useState<"idle" | "waiting" | "drawn">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Already on screen when the page opens: leave it drawn.
    const box = el.getBoundingClientRect();
    if (box.top < window.innerHeight * 0.85 && box.bottom > 0) return;
    setState("waiting");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setState("drawn");
          io.disconnect();
        }
      },
      { threshold: 1, rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <p className={cn("text-[0.8125rem] font-bold tracking-[0.12em] text-pine uppercase", className)}>
      {/* -mx-1 px-1: the stroke reaches a little past the letters while they line up with the headline. */}
      <span
        ref={ref}
        className={cn(
          "-mx-1 bg-[linear-gradient(var(--color-yellow),var(--color-yellow))] bg-no-repeat px-1 [background-position:0_88%] [box-decoration-break:clone]",
          state === "waiting" ? "[background-size:0%_48%]" : "[background-size:100%_48%]",
          state !== "idle" && "transition-[background-size] delay-150 duration-700 ease-out motion-reduce:transition-none",
        )}
      >
        {children}
      </span>
    </p>
  );
}
