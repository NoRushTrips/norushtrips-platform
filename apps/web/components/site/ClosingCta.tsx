import type { ReactNode } from "react";
import { getBusiness } from "@/lib/business";
import { whatsAppLink } from "@/lib/contact";
import { ClosingRoad } from "./ClosingRoad";

export type ClosingCtaProps = {
  eyebrow?: string;
  title: string;
  text: string;
  action: ReactNode;
};

// Small spaced capitals in yellow, for labels on pine (docs/05 §4, Eyebrow).
const eyebrowClass = "text-eyebrow font-semibold tracking-[0.1em] text-yellow uppercase";

/**
 * The closing section at the end of a page (docs/05 §6): pine and dark pine side by side, with the
 * yellow road drawn up the middle. The page's own call to action on the left; on the right, "Talk
 * to us" for people who would rather speak to our trip designers. The talk panel links to WhatsApp, or to email when no WhatsApp
 * number is set in Business identity, and is left out when neither is.
 */
export async function ClosingCta({ eyebrow, title, text, action }: ClosingCtaProps) {
  const business = await getBusiness();
  const talkHref =
    whatsAppLink("Hi NoRush, I'd like to talk to one of your trip designers.", business.whatsapp) ??
    (business.email ? `mailto:${business.email}` : undefined);
  const external = talkHref?.startsWith("https://");

  // Side padding that lines up with the page container (Container: px-5 md:px-8 lg:px-16, 82rem).
  const edge = "px-5 md:px-8 lg:px-[max(4rem,calc((100vw-82rem)/2+4rem))]";

  return (
    <section
      aria-labelledby="closing-title"
      className={`relative grid overflow-hidden bg-pine text-white lg:min-h-[min(88vh,47.5rem)] lg:items-center lg:gap-x-[clamp(1.5rem,3vw,3rem)] ${edge} ${
        talkHref
          ? "lg:grid-cols-[minmax(0,1fr)_clamp(15rem,26vw,23.75rem)_minmax(0,1fr)] lg:bg-[linear-gradient(to_right,var(--color-pine)_50%,var(--color-pine-2)_50%)]"
          : "lg:grid-cols-[minmax(0,1fr)_clamp(15rem,26vw,23.75rem)]"
      }`}
    >
      <div className="flex flex-col items-start gap-5 pt-[4.5rem] lg:py-20">
        {eyebrow && <p className={eyebrowClass}>{eyebrow}</p>}
        <h2 id="closing-title" className="max-w-[11ch] text-feature font-headline">
          {title}
        </h2>
        <p className="max-w-[30ch] text-body-lg text-on-pine">{text}</p>
        <div className="mt-2">{action}</div>
      </div>
      <div aria-hidden="true" className="relative my-4 h-[15rem] overflow-hidden md:my-6 md:h-[21.25rem] lg:my-0 lg:h-auto lg:self-stretch lg:overflow-visible">
        <ClosingRoad />
      </div>
      {talkHref && (
        // Full-bleed dark pine below on small screens; on large ones the background split shows it.
        <div className="-mx-5 flex flex-col items-start gap-5 bg-pine-2 px-5 pt-16 pb-20 md:-mx-8 md:px-8 lg:mx-0 lg:bg-transparent lg:px-0 lg:py-20">
          <p className={eyebrowClass}>Prefer to talk?</p>
          <h2 className="max-w-[11ch] text-feature font-headline">Speak to our trip designers.</h2>
          <p className="max-w-[30ch] text-body-lg text-on-pine">
            Ask about the stays, the dates or changing the plan. We’ll help you shape it.
          </p>
          <a
            href={talkHref}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="mt-2 inline-flex min-h-12 items-center justify-center rounded-full bg-white px-6 font-semibold text-pine transition-colors hover:bg-mist"
          >
            Talk to us
            {external && <span className="sr-only"> on WhatsApp (opens in a new tab)</span>}
          </a>
        </div>
      )}
    </section>
  );
}
