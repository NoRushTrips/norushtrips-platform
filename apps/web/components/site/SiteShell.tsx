import { AttributionCapture } from "@/components/enquiry/AttributionCapture";
import { getBusiness } from "@/lib/business";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { MobileTabBar } from "./MobileTabBar";
import { WhatsAppFloat } from "./WhatsAppFloat";

/**
 * The public site shell: skip link, header, main content, footer, the floating WhatsApp button
 * (tablet and desktop) and the phone bottom bar, with space under the footer so nothing hides
 * behind the bar on phones.
 */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  const business = await getBusiness();
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-button bg-ink px-5 py-3 text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer business={business} />
      <div aria-hidden="true" className="h-[calc(5.25rem+env(safe-area-inset-bottom))] bg-white md:hidden" />
      <WhatsAppFloat number={business.whatsapp} />
      <MobileTabBar whatsapp={business.whatsapp} />
      <AttributionCapture />
    </>
  );
}
