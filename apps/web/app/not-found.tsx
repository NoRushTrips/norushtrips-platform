// 404 for addresses outside the site's pages. Pages inside (site) use (site)/not-found.tsx, which
// sits inside the site layout and so does not add the shell again.
import type { Metadata } from "next";
import { NotFoundMessage } from "@/components/site/NotFoundMessage";
import { SiteShell } from "@/components/site/SiteShell";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <SiteShell>
      <NotFoundMessage />
    </SiteShell>
  );
}
