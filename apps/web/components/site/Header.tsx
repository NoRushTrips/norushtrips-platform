import Link from "next/link";
import { Container, Logo } from "@norush/ui";
import { PrimaryCta } from "./Cta";
import { DesktopNav } from "./DesktopNav";
import { HeaderScrollState } from "./HeaderScrollState";
import { MobileNav } from "./MobileNav";

export function Header() {
  return (
    // A floating white bar (C4 reference design). Its inner padding sits outside the page margin
    // (negative margin), so the logo and Plan Your Trip line up with the page content. Its surround is transparent: the Mist page shows
    // through, and a full-screen hero slides up behind it. Over that hero the bar itself turns
    // transparent with white text (over-hero). It stays at the top while scrolling (sticky) and
    // turns solid once the hero has scrolled away. Total height: 5.5rem on small screens, 6rem on
    // large ones; the mobile menu and the hero rely on these.
    <header className="sticky top-0 z-40 py-3">
      <HeaderScrollState />
      <Container>
        <div className="flex h-16 items-center justify-between gap-8 -mx-3 rounded-card bg-white px-3 md:-mx-5 md:px-5 transition-[background-color,box-shadow] duration-300 scrolled:shadow-[0_10px_30px_-12px_rgb(29_36_48/0.25)] over-hero:bg-transparent over-hero:shadow-none lg:-mx-6 lg:h-[4.5rem] lg:px-6">
          <Link href="/" aria-label="NoRush home" className="shrink-0">
            <Logo className="transition-colors duration-300 over-hero:text-white" />
          </Link>
          <DesktopNav />
          <div className="hidden lg:block">
            <PrimaryCta />
          </div>
          <MobileNav />
        </div>
      </Container>
    </header>
  );
}
