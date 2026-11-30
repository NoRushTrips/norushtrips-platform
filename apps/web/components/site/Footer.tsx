import Link from "next/link";
import { Container, Text } from "@norush/ui";
import type { BusinessProfileRecord } from "@norush/database";
import { SOCIAL_NETWORKS, type SocialNetwork } from "@norush/domain";
import { whatsAppLink } from "@/lib/contact";
import { RoadMark } from "./BrandLogo";
import { PLAN_YOUR_TRIP_HREF, mainNav, type NavLink } from "./navigation";

// Flatten the main navigation for the footer: sub-pages are listed directly.
const explore: NavLink[] = mainNav
  .filter((item) => item.href !== "/about")
  .flatMap((item) => item.children ?? [item]);

const company: NavLink[] = [
  { label: "About", href: "/about" },
  { label: "How we’re different", href: "/about#different" },
  { label: "Plan your trip", href: PLAN_YOUR_TRIP_HREF },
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
    // V1 footer (docs/05 §6; owner decision, 30 November 2026): white, grey links that darken on
    // hover, ink headings, and the giant name at the foot.
    <footer className="border-t border-cloud bg-white text-[0.875rem] text-dusk">
      <Container className="flex flex-col gap-14 pt-16">
        <div className="flex flex-col gap-12 md:flex-row md:justify-between">
          <p className="max-w-[16ch] text-[1.5rem] leading-tight font-semibold tracking-[-0.03em] text-ink">
            Time well travelled.
          </p>
          <div className="flex flex-wrap gap-x-16 gap-y-10">
            <FooterColumn title="Explore" links={explore} />
            <FooterColumn title="NoRush" links={company} />
            {/* Contact details from Business identity in the admin; empty ones are left out. */}
            {hasContact && (
              <div className="flex max-w-64 flex-col gap-4">
                <h2 className={headingClass}>Contact</h2>
                <address className="flex flex-col gap-0.5 not-italic md:gap-2">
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
                        className={linkClass}
                      >
                        {address.join(", ")}
                        <span className="sr-only"> (map, opens in a new tab)</span>
                      </a>
                    ) : (
                      <span>{address.join(", ")}</span>
                    ))}
                  {b.hoursNote && <span className="text-small">{b.hoursNote}</span>}
                </address>
              </div>
            )}
            {social.length > 0 && <FooterColumn title="Follow" links={social} external />}
          </div>
        </div>
        <div className="flex flex-col gap-1.5 border-t border-cloud pt-6">
          <Text size="small" className="text-dusk">
            © {new Date().getFullYear()} {b.legalName ?? b.brandName}
            {b.gstin && <> · GSTIN {b.gstin}</>}
          </Text>
          {b.registrations.length > 0 && (
            <Text size="small" className="text-dusk">
              {b.registrations
                .map((r) => (r.number ? `${r.name}: ${r.number}` : r.name))
                .join(" · ")}
            </Text>
          )}
        </div>
        <GiantName />
      </Container>
    </footer>
  );
}

/**
 * The giant name at the foot (owner decision, 30 November 2026): the yellow road-N mark stands in
 * for the N, then "oRush" in light grey, fading towards the bottom as if it sinks into the page.
 * "oRush" is SVG text spread by its letter spacing (not the letters) to fill the rest of the width
 * exactly on any screen; the mark is sized to the letters' capital height and sits on their
 * baseline. Decorative: the page already names NoRush.
 */
function GiantName() {
  return (
    <div aria-hidden="true" className="flex items-end gap-[1.2vw] overflow-hidden pb-2">
      <RoadMark className="mb-[1.9%] h-auto! w-[19%]!" />
      <div className="min-w-0 flex-1">
        <svg viewBox="0 0 820 220" className="block w-full overflow-visible">
          <defs>
            <linearGradient id="footer-name-fade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0.15" style={{ stopColor: "var(--color-cloud)" }} />
              <stop offset="1" style={{ stopColor: "var(--color-cloud)", stopOpacity: 0.15 }} />
            </linearGradient>
          </defs>
          <text
            x="0"
            y="200"
            textLength="820"
            lengthAdjust="spacing"
            fill="url(#footer-name-fade)"
            className="font-headline"
            style={{ fontSize: 270, fontWeight: 800, letterSpacing: "-0.04em" }}
          >
            oRush
          </text>
        </svg>
      </div>
    </div>
  );
}

// Taller on phones, so a thumb lands on the right link.
const linkClass = "py-2 text-dusk transition-colors hover:text-ink md:py-0";
const headingClass = "text-[0.875rem] font-semibold tracking-[-0.01em] text-ink";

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
      <h2 className={headingClass}>{title}</h2>
      <ul className="flex flex-col gap-0.5 md:gap-2">
        {links.map((link) => (
          <li key={link.href}>
            {external ? (
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-block ${linkClass}`}
              >
                {link.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <Link href={link.href} className={`inline-block ${linkClass}`}>
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
