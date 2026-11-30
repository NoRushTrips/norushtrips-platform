"use client";

import { useEffect, useId, useRef, useState } from "react";

/**
 * The "?" beside the price (docs/05 §6, Trip card). It opens on mouse hover and on keyboard focus,
 * closes a moment after the pointer leaves (so it can move into the box), and opens on tap on
 * touch screens. Escape or a tap elsewhere closes it.
 */
export function PriceHelp({ title, lines }: { title: string; lines: string[] }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const wrapper = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const show = () => {
    clearTimeout(timer.current);
    setOpen(true);
  };
  const hideSoon = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 180);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onPointer = (e: PointerEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    // Hover only where a mouse can hover; touch screens use the tap.
    <div
      ref={wrapper}
      className="relative"
      onPointerEnter={(e) => e.pointerType === "mouse" && show()}
      onPointerLeave={(e) => e.pointerType === "mouse" && hideSoon()}
    >
      <button
        type="button"
        aria-label={title}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => (open ? setOpen(false) : show())}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && show()}
        onBlur={hideSoon}
        className="flex size-7 items-center justify-center rounded-full bg-yellow text-pine transition-colors hover:bg-pine hover:text-white aria-expanded:bg-pine aria-expanded:text-white"
      >
        <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className="size-3.5">
          <path d="M5.2 5.1a1.9 1.9 0 1 1 2.6 1.8c-.5.2-.8.6-.8 1.1v.4" />
          <circle cx="7" cy="10.9" r=".4" fill="currentColor" />
        </svg>
      </button>
      <div
        id={id}
        role="dialog"
        aria-label={title}
        hidden={!open}
        className="absolute top-[calc(100%+0.625rem)] right-0 z-20 w-72 rounded-[1.125rem] bg-white px-5 py-4 text-left shadow-[0_20px_44px_-14px_rgb(14_30_30/0.38),0_0_0_1px_var(--color-cloud)]"
      >
        <p className="text-body font-semibold tracking-[-0.02em] text-ink">{title}</p>
        {lines.map((line) => (
          <p key={line} className="mt-2 text-[0.875rem] leading-snug text-ink">
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}
