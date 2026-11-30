"use client";

import { useEffect, useRef, useState } from "react";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * A statement whose words fill in from pale to ink as it scrolls up the screen (docs/05 §7, "Why
 * fewer places?"). Screen readers and reduced-motion visitors get the plain sentence in ink.
 */
export function FillStatement({ text, className = "" }: { text: string; className?: string }) {
  const el = useRef<HTMLParagraphElement>(null);
  const words = text.trim().split(/\s+/);
  const [lit, setLit] = useState(words.length);

  useEffect(() => {
    const p = el.current;
    if (!p || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const run = () => {
      frame = 0;
      const r = p.getBoundingClientRect();
      const share = clamp((window.innerHeight * 0.82 - r.top) / (r.height + window.innerHeight * 0.3));
      setLit(Math.round(share * words.length));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(run);
    };
    run();
    window.addEventListener("scroll", queue, { passive: true });
    return () => {
      window.removeEventListener("scroll", queue);
      cancelAnimationFrame(frame);
    };
  }, [words.length]);

  return (
    <p ref={el} aria-label={text} className={className}>
      {words.map((w, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={`transition-colors duration-500 ease-linear ${i < lit ? "text-ink" : "text-[#c3cecc]"}`}
        >
          {w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}
