import { AttributionCapture } from "@/components/enquiry/AttributionCapture";
import { Footer } from "./Footer";
import { Header } from "./Header";

/** The public site shell: skip link, header, main content and footer. */
export function SiteShell({ children }: { children: React.ReactNode }) {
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
      <Footer />
      <AttributionCapture />
    </>
  );
}
