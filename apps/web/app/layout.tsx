import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

// Brand typeface (ADR-007): Light headlines, Regular body/UI, Medium buttons and labels.
const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: { default: "NoRush · Time well travelled.", template: "%s · NoRush" },
  description: "Time well travelled.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={outfit.variable}>
      <body className="flex min-h-screen flex-col">{children}</body>
    </html>
  );
}
