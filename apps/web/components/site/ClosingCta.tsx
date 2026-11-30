import type { ReactNode } from "react";
import { getBusiness } from "@/lib/business";
import { whatsAppLink } from "@/lib/contact";

export type ClosingCtaProps = {
  eyebrow?: string;
  title: string;
  text: string;
  action: ReactNode;
};

// Small spaced capitals in yellow, for labels on pine (docs/05 §4, Eyebrow).
const eyebrowClass = "text-eyebrow font-semibold tracking-[0.1em] text-yellow uppercase";

/**
 * The closing section at the end of a page (docs/05 §6): pine and dark pine side by side. The
 * page's own call to action on the left; on the right, "Talk to us" for people who would rather
 * speak to our trip designers. The talk panel links to WhatsApp, or to email when no WhatsApp
 * number is set in Business identity, and is left out when neither is.
 */
export async function ClosingCta({ eyebrow, title, text, action }: ClosingCtaProps) {
  const business = await getBusiness();
  const talkHref =
    whatsAppLink("Hi NoRush, I'd like to talk to one of your trip designers.", business.whatsapp) ??
    (business.email ? `mailto:${business.email}` : undefined);
  const external = talkHref?.startsWith("https://");

  return (
    <section aria-labelledby="closing-title" className="grid bg-pine text-white lg:grid-cols-2">
      <div className="flex flex-col items-start gap-5 px-5 py-20 md:px-8 lg:py-28 lg:pr-16 lg:pl-[max(4rem,calc((100vw-82rem)/2+4rem))]">
        {eyebrow && <p className={eyebrowClass}>{eyebrow}</p>}
        <h2 id="closing-title" className="max-w-[13ch] text-feature font-headline">
          {title}
        </h2>
        <p className="max-w-[34ch] text-body-lg text-on-pine">{text}</p>
        <div className="mt-2">{action}</div>
      </div>
      {talkHref && (
        <div className="flex flex-col items-start gap-5 bg-pine-2 px-5 py-20 md:px-8 lg:py-28 lg:pr-[max(4rem,calc((100vw-82rem)/2+4rem))] lg:pl-16">
          <p className={eyebrowClass}>Prefer to talk?</p>
          <h2 className="max-w-[13ch] text-feature font-headline">Speak to our trip designers.</h2>
          <p className="max-w-[34ch] text-body-lg text-on-pine">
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
