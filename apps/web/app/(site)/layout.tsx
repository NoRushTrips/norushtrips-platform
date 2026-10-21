import { SiteShell } from "@/components/site/SiteShell";

// Every page in (site) shares one header and footer.
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <SiteShell>{children}</SiteShell>;
}
