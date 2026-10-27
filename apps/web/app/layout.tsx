import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import { getBusiness } from "@/lib/business";
import { SITE_DESCRIPTION, SITE_NAME, indexingEnabled, siteUrl } from "@/lib/seo";
import "./globals.css";

// Brand typeface (ADR-007): Light headlines, Regular body/UI, Medium buttons and labels.
const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
  variable: "--font-outfit",
});

export async function generateMetadata(): Promise<Metadata> {
  // Description, default share image and site verification come from Business identity.
  const business = await getBusiness();
  const other: Record<string, string> = {};
  if (business.bingVerification) other["msvalidate.01"] = business.bingVerification;
  return {
    metadataBase: new URL(siteUrl()),
    // Soft launch: no indexing until SITE_INDEXING is on (lib/seo.ts).
    robots: indexingEnabled() ? undefined : { index: false, follow: false },
    title: { default: "NoRush · Time well travelled.", template: "%s · NoRush" },
    description: business.siteDescription ?? SITE_DESCRIPTION,
    applicationName: SITE_NAME,
    openGraph: {
      siteName: SITE_NAME,
      locale: "en_IN",
      type: "website",
      images: business.shareImage
        ? [{ url: business.shareImage.src, alt: business.shareImage.alt }]
        : undefined,
    },
    verification: {
      google: business.googleVerification ?? undefined,
      other: Object.keys(other).length > 0 ? other : undefined,
    },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={outfit.variable}>
      <body className="flex min-h-screen flex-col">{children}</body>
    </html>
  );
}
