"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import { whatsAppLink } from "@/lib/contact";
import { WhatsAppIcon } from "./WhatsAppIcon";

const GREETING = "Hi NoRush, I have a question.";

/**
 * A floating WhatsApp button on every page (owner decision, 27 October 2026), so visitors can
 * message NoRush at any time. The first message names the page they were on. It steps aside while
 * a page's own WhatsApp button (marked data-whatsapp-inline, e.g. in the journey price panel) is
 * on screen, so the two never show together. Hidden when no number is configured, and on phones,
 * where the bottom bar's "Talk to us" takes its place (owner decision, 1 December 2026).
 */
export function WhatsAppFloat({ number }: { number?: string | null }) {
  const pathname = usePathname();
  // Which page's inline WhatsApp button is on screen; a new page starts with none.
  const [inlineShownOn, setInlineShownOn] = useState<string | null>(null);
  const inlineVisible = inlineShownOn === pathname;

  useEffect(() => {
    const inline = document.querySelectorAll("[data-whatsapp-inline]");
    if (inline.length === 0) return;
    const shown = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) shown.add(entry.target);
        else shown.delete(entry.target);
      }
      setInlineShownOn(shown.size > 0 ? pathname : null);
    });
    inline.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  const href = whatsAppLink(GREETING, number);
  if (!href) return null;

  // The page address is only known in the browser: add it to the first message on click.
  function addPage(event: MouseEvent<HTMLAnchorElement>) {
    const withPage = whatsAppLink(`${GREETING} ${window.location.href}`, number);
    if (withPage) event.currentTarget.href = withPage;
  }

  return (
    <a
      href={href}
      onClick={addPage}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with NoRush on WhatsApp (opens in a new tab)"
      title="Chat with us on WhatsApp"
      inert={inlineVisible}
      className={`fixed right-5 bottom-5 z-30 flex size-14 max-md:hidden items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_10px_24px_-8px_rgb(29_36_48/0.45)] transition-[opacity,translate,background-color] duration-300 hover:bg-[#1EBE5A] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink motion-reduce:transition-none lg:right-8 lg:bottom-8 ${
        inlineVisible ? "pointer-events-none translate-y-3 opacity-0" : "opacity-100"
      }`}
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}
