import Link from "next/link";
import { Container, Eyebrow, Logo, Text } from "@norush/ui";
import { PLAN_YOUR_TRIP_HREF, mainNav, type NavLink } from "./navigation";

// Flatten the main navigation for the footer: sub-pages are listed directly.
const explore: NavLink[] = mainNav
  .filter((item) => item.href !== "/about")
  .flatMap((item) => item.children ?? [item]);

const company: NavLink[] = [
  { label: "About", href: "/about" },
  { label: "Plan Your Trip", href: PLAN_YOUR_TRIP_HREF },
  { label: "Privacy", href: "/privacy" },
];

export function Footer() {
  return (
    <footer className="bg-ink text-white">
      <Container className="flex flex-col gap-14 py-16">
        <div className="flex flex-col gap-12 md:flex-row md:justify-between">
          <div className="flex flex-col gap-4">
            <Link href="/" aria-label="NoRush home" className="self-start">
              <Logo tone="white" />
            </Link>
            <Text size="body-lg" className="text-cloud">
              Time well travelled.
            </Text>
          </div>
          <div className="flex gap-16">
            <FooterColumn title="Explore" links={explore} />
            <FooterColumn title="NoRush" links={company} />
          </div>
        </div>
        <div className="border-t border-white/15 pt-6">
          <Text size="small" className="text-cloud">
            © {new Date().getFullYear()} NoRush
          </Text>
        </div>
      </Container>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: NavLink[] }) {
  return (
    <nav aria-label={title} className="flex flex-col gap-4">
      <Eyebrow as="h2" className="text-cloud">
        {title}
      </Eyebrow>
      <ul className="flex flex-col gap-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-body text-white transition-colors hover:text-cloud"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
