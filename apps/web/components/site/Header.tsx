import Link from "next/link";
import { Container } from "@norush/ui";
import { BrandLogo } from "./BrandLogo";
import { HeaderCta } from "./Cta";
import { DesktopNav } from "./DesktopNav";
import { HeaderScrollState } from "./HeaderScrollState";
import { MobileNav } from "./MobileNav";

export function Header() {
  return (
    // V1 navigation (docs/05 §5): a translucent white bar, the same on every page and at every
    // depth, with the logo, the main links and a small yellow "Plan your trip". It stays at the top
    // while scrolling (sticky). Height: 4rem on small screens, 4.5rem on large ones (--nav-bottom in
    // globals.css); the mobile menu, the section tabs and the hero rely on these.
    // The blur sits on a background layer (::before): a backdrop filter on the header itself would
    // trap the full-screen mobile menu inside the bar.
    <header className="sticky top-0 z-40 border-b border-cloud/80 before:absolute before:inset-0 before:-z-10 before:bg-white/85 before:backdrop-blur-xl before:backdrop-saturate-150">
      <HeaderScrollState />
      <Container className="flex h-16 items-center gap-8 lg:h-[4.5rem]">
        <Link href="/" aria-label="NoRush Trips home" className="tap-target mr-auto shrink-0">
          <BrandLogo />
        </Link>
        <DesktopNav />
        <HeaderCta />
        <MobileNav />
      </Container>
    </header>
  );
}
