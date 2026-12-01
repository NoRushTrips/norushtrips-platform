"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Eyebrow, cn } from "@norush/ui";
import { PrimaryCta } from "./Cta";
import { OPEN_MENU_EVENT } from "./MobileTabBar";
import { isActive, mainNav } from "./navigation";

export function MobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const wrapper = useRef<HTMLDivElement>(null);
  const close = () => setOpen(false);

  // The phone bottom bar's Menu button opens the same menu.
  useEffect(() => {
    const openMenu = () => setOpen(true);
    window.addEventListener(OPEN_MENU_EVENT, openMenu);
    return () => window.removeEventListener(OPEN_MENU_EVENT, openMenu);
  }, []);

  // Escape closes the menu and returns focus to the toggle.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    // The menu covers the page: keep the page behind it from scrolling.
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open]);

  return (
    <div
      ref={wrapper}
      className="lg:hidden"
      // Tabbing past the last link closes the menu instead of moving behind it.
      onBlur={(e) => {
        if (e.relatedTarget && !wrapper.current?.contains(e.relatedTarget as Node)) close();
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
        className="-mr-2.5 flex size-11 items-center justify-center text-ink"
      >
        <svg viewBox="0 0 18 14" aria-hidden="true" className="h-3.5 w-[18px]">
          {open ? (
            <path
              d="M3 1l12 12M15 1L3 13"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M1 3h16M1 11h16"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          )}
        </svg>
      </button>

      <nav
        id="mobile-menu"
        aria-label="Main"
        hidden={!open}
        className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto border-t border-cloud bg-white"
      >
        <div className="flex flex-col gap-8 px-5 py-8 md:px-8">
          <ul className="flex flex-col gap-1">
            {mainNav.map((item) =>
              item.children ? (
                <li key={item.href} className="flex flex-col gap-1 py-3">
                  <Eyebrow as="span" tone="muted">
                    {item.label}
                  </Eyebrow>
                  <ul className="flex flex-col">
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <MobileLink
                          href={child.href}
                          active={pathname === child.href}
                          onNavigate={close}
                        >
                          {child.label}
                        </MobileLink>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={item.href}>
                  <MobileLink
                    href={item.href}
                    active={isActive(pathname, item.href)}
                    onNavigate={close}
                  >
                    {item.label}
                  </MobileLink>
                </li>
              ),
            )}
          </ul>
          <PrimaryCta onClick={close} className="self-start" />
        </div>
      </nav>
    </div>
  );
}

function MobileLink({
  href,
  active,
  onNavigate,
  children,
}: {
  href: string;
  active: boolean;
  onNavigate: () => void;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 py-2 text-h3 text-ink",
        active && "before:size-2 before:rounded-full before:bg-terracotta",
      )}
    >
      {children}
    </Link>
  );
}
