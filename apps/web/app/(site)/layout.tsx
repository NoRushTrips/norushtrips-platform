import { AttributionCapture } from "@/components/enquiry/AttributionCapture";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";

// The public site shell: every page in (site) shares one header and footer.
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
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
