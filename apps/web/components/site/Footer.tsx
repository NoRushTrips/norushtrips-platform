import Link from "next/link";
import { Container, Eyebrow, Logo, Text } from "@norush/ui";
import type { BusinessProfileRecord } from "@norush/database";
import { SOCIAL_NETWORKS, type SocialNetwork } from "@norush/domain";
import { whatsAppLink } from "@/lib/contact";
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

export function Footer({ business: b }: { business: BusinessProfileRecord }) {
  const whatsapp = whatsAppLink("Hi NoRush, I have a question.", b.whatsapp);
  const address = [
    b.addressStreet,
    b.addressLocality,
    [b.addressCity, b.addressPostalCode].filter(Boolean).join(" "),
    // Chandigarh is both the city and the region; don't print it twice.
    b.addressRegion?.trim().toLowerCase() === b.addressCity?.trim().toLowerCase()
      ? undefined
      : b.addressRegion,
  ].filter(Boolean);
  const social = (Object.keys(SOCIAL_NETWORKS) as SocialNetwork[])
    .filter((n) => b.social[n])
    .map((n) => ({ label: SOCIAL_NETWORKS[n].replace(" (Twitter)", ""), href: b.social[n]! }));
  const hasContact = Boolean(b.email || b.phone || whatsapp || address.length > 0 || b.hoursNote);

  return (
    <footer className="bg-ink text-white">
      <Container className="flex flex-col gap-14 py-16">
        <div className="flex flex-col gap-12 md:flex-row md:justify-between">
          <div className="flex flex-col gap-4">
            <Link href="/" aria-label="NoRush home" className="tap-target self-start">
              <Logo tone="white" />
            </Link>
            <Text size="body-lg" className="text-cloud">
              Time well travelled.
            </Text>
          </div>
          <div className="flex flex-wrap gap-x-16 gap-y-10">
            <FooterColumn title="Explore" links={explore} />
            <FooterColumn title="NoRush" links={company} />
            {/* Contact details from Business identity in the admin; empty ones are left out. */}
            {hasContact && (
              <div className="flex max-w-64 flex-col gap-4">
                <Eyebrow as="h2" tone="inverse">
                  Contact
                </Eyebrow>
                <address className="flex flex-col gap-0.5 text-body not-italic md:gap-2.5">
                  {b.email && (
                    <a href={`mailto:${b.email}`} className={linkClass}>
                      {b.email}
                    </a>
                  )}
                  {b.phone && (
                    <a href={`tel:${b.phone.replace(/[^\d+]/g, "")}`} className={linkClass}>
                      {b.phone}
                    </a>
                  )}
                  {whatsapp && (
                    <a
                      href={whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkClass}
                    >
                      WhatsApp<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  )}
                  {address.length > 0 &&
                    (b.googleMapsUrl ? (
                      <a
                        href={b.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${linkClass} text-cloud`}
                      >
                        {address.join(", ")}
                        <span className="sr-only"> (map, opens in a new tab)</span>
                      </a>
                    ) : (
                      <span className="text-cloud">{address.join(", ")}</span>
                    ))}
                  {b.hoursNote && <span className="text-small text-cloud">{b.hoursNote}</span>}
                </address>
              </div>
            )}
            {social.length > 0 && <FooterColumn title="Follow" links={social} external />}
          </div>
        </div>
        <div className="flex flex-col gap-1.5 border-t border-white/15 pt-6">
          <Text size="small" className="text-cloud">
            © {new Date().getFullYear()} {b.legalName ?? b.brandName}
            {b.gstin && <> · GSTIN {b.gstin}</>}
          </Text>
          {b.registrations.length > 0 && (
            <Text size="small" className="text-cloud">
              {b.registrations
                .map((r) => (r.number ? `${r.name}: ${r.number}` : r.name))
                .join(" · ")}
            </Text>
          )}
        </div>
      </Container>
    </footer>
  );
}

// Taller on phones, so a thumb lands on the right link.
const linkClass = "py-2 text-white transition-colors hover:text-cloud md:py-0";

function FooterColumn({
  title,
  links,
  external,
}: {
  title: string;
  links: NavLink[];
  /** Links to other sites (social profiles) open in a new tab. */
  external?: boolean;
}) {
  return (
    <nav aria-label={title} className="flex flex-col gap-4">
      <Eyebrow as="h2" tone="inverse">
        {title}
      </Eyebrow>
      <ul className="flex flex-col gap-0.5 md:gap-2.5">
        {links.map((link) => (
          <li key={link.href}>
            {external ? (
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-block text-body ${linkClass}`}
              >
                {link.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <Link href={link.href} className={`inline-block text-body ${linkClass}`}>
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
