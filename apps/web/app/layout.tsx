import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NoRush",
  description: "Time well travelled.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
