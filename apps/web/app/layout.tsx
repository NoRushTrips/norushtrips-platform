import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import { SITE_DESCRIPTION, SITE_NAME, indexingEnabled, siteUrl } from "@/lib/seo";
import "./globals.css";

// Brand typeface (ADR-007): Light headlines, Regular body/UI, Medium buttons and labels.
const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  // Soft launch: no indexing until SITE_INDEXING is on (lib/seo.ts).
  robots: indexingEnabled() ? undefined : { index: false, follow: false },
  title: { default: "NoRush · Time well travelled.", template: "%s · NoRush" },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { siteName: SITE_NAME, locale: "en_IN", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={outfit.variable}>
      <body className="flex min-h-screen flex-col">{children}</body>
    </html>
  );
}
