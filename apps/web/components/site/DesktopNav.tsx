"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@norush/ui";
import { isActive, mainNav, type NavItem } from "./navigation";

// inline-flex for links too, so links and the dropdown button share one box and one baseline.
// V1 (docs/05 §5): small grey links that darken on hover; the current page is ink and bold.
const linkBase = "inline-flex min-h-11 items-center text-[0.875rem] transition-colors";
const linkState = (active: boolean) =>
  active ? "font-semibold text-ink" : "text-dusk hover:text-ink";

export function DesktopNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="hidden lg:block">
      <ul className="flex items-center gap-8">
        {mainNav.map((item) => (
          <li key={item.href}>
            {item.children ? (
              <Dropdown item={item} pathname={pathname} />
            ) : (
              <Link
                href={item.href}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className={cn(linkBase, linkState(isActive(pathname, item.href)))}
              >
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Dropdown({ item, pathname }: { item: NavItem; pathname: string }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const wrapper = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // Close on outside click or Escape while open.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const active = isActive(pathname, item.href);

  return (
    <div
      ref={wrapper}
      className="relative"
      // Close when keyboard focus moves on past the menu.
      onBlur={(e) => {
        if (!wrapper.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        className={cn(linkBase, linkState(active), "flex items-center gap-2")}
      >
        {item.label}
        <svg
          viewBox="0 0 10 6"
          aria-hidden="true"
          className={cn("h-1.5 w-2.5 transition-transform", open && "rotate-180")}
        >
          <path
            d="M1 1l4 4 4-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <ul
        id={menuId}
        hidden={!open}
        className="absolute top-full left-1/2 z-50 mt-4 w-72 -translate-x-1/2 rounded-card border border-cloud bg-white p-2"
      >
        {item.children?.map((child) => (
          <li key={child.href}>
            <Link
              href={child.href}
              onClick={() => setOpen(false)}
              aria-current={pathname === child.href ? "page" : undefined}
              className={cn(
                "block rounded-input px-4 py-3 text-body text-ink transition-colors hover:bg-mist",
                pathname === child.href && "bg-mist",
              )}
            >
              {child.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
