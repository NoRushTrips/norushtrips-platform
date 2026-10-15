import Link from "next/link";
import { Container, Logo } from "@norush/ui";
import { PrimaryCta } from "./Cta";
import { DesktopNav } from "./DesktopNav";
import { MobileNav } from "./MobileNav";

export function Header() {
  return (
    <header className="relative z-40 border-b border-cloud bg-mist">
      <Container className="flex h-20 items-center justify-between gap-8">
        <Link href="/" aria-label="NoRush home" className="shrink-0">
          <Logo />
        </Link>
        <DesktopNav />
        <div className="hidden lg:block">
          <PrimaryCta />
        </div>
        <MobileNav />
      </Container>
    </header>
  );
}
