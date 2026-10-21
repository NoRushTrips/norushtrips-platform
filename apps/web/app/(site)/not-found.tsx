// 404 for notFound() inside the site, e.g. an unpublished journey. The site layout already
// provides the header and footer.
import type { Metadata } from "next";
import { NotFoundMessage } from "@/components/site/NotFoundMessage";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function SiteNotFound() {
  return <NotFoundMessage />;
}
