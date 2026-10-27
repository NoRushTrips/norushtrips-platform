import { AttributionCapture } from "@/components/enquiry/AttributionCapture";
import { getBusiness } from "@/lib/business";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { WhatsAppFloat } from "./WhatsAppFloat";

/** The public site shell: skip link, header, main content, footer and the floating WhatsApp button. */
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
      <WhatsAppFloat number={business.whatsapp} />
      <AttributionCapture />
    </>
  );
}
