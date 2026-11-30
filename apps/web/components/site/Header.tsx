import Link from "next/link";
import { Container, Logo } from "@norush/ui";
import { DesktopNav } from "./DesktopNav";
import { HeaderScrollState } from "./HeaderScrollState";
import { MobileNav } from "./MobileNav";

export function Header() {
  return (
    // A full-width white bar flush with the top of the screen (owner decision, 26 October 2026,
    // replacing the floating rounded bar). Over a full-screen hero it is transparent with white
    // text (over-hero) and turns white once the hero has scrolled away. It stays at the top while
    // scrolling (sticky). Height: 4rem on small screens, 4.5rem on large ones (--nav-bottom in
    // globals.css); the mobile menu and the hero rely on these.
    <header className="sticky top-0 z-40 border-b border-cloud bg-white transition-[background-color,border-color,box-shadow] duration-300 scrolled:shadow-[0_10px_30px_-12px_rgb(29_36_48/0.25)] over-hero:border-transparent over-hero:bg-transparent over-hero:shadow-none">
      <HeaderScrollState />
      <Container className="flex h-16 items-center justify-between gap-8 lg:h-[4.5rem]">
        <Link href="/" aria-label="NoRush home" className="tap-target shrink-0">
          <Logo className="transition-colors duration-300 over-hero:text-white" />
        </Link>
        <DesktopNav />
        <MobileNav />
      </Container>
    </header>
  );
}
