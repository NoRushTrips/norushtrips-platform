import Link from "next/link";
import { Container } from "@norush/ui";
import { absoluteUrl } from "@/lib/seo";

export type TrailCrumb = { label: string; href?: string };

/**
 * The strip under a page hero: where you are (breadcrumbs) and ways to share the page. Share
 * options are plain links to each service's own share page, so no third-party scripts load.
 * Icons are Tabler outline icons (MIT), inlined.
 */
export function PageTrail({
  crumbs,
  path,
  title,
}: {
  /** Trail after Home, ending with the current page (no link). */
  crumbs: TrailCrumb[];
  /** This page's path, e.g. /journeys/japan-unhurried. */
  path: string;
  /** Used as the shared message and email subject. */
  title: string;
}) {
  const url = absoluteUrl(path);
  const text = `${title} · NoRush`;
  const share = [
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      icon: <path d="M7 10v4h3v7h4v-7h3l1 -4h-4v-2a1 1 0 0 1 1 -1h3v-4h-3a5 5 0 0 0 -5 5v2h-3" />,
    },
    {
      label: "X",
      href: `https://x.com/intent/post?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
      icon: (
        <>
          <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
          <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
        </>
      ),
    },
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`,
      icon: (
        <>
          <path d="M3 21l1.65 -3.8a9 9 0 1 1 3.4 2.9l-5.05 .9" />
          <path d="M9 10a.5 .5 0 0 0 1 0v-1a.5 .5 0 0 0 -1 0v1a5 5 0 0 0 5 5h1a.5 .5 0 0 0 0 -1h-1a.5 .5 0 0 0 0 1" />
        </>
      ),
    },
    {
      label: "Email",
      href: `mailto:?subject=${encodeURIComponent(text)}&body=${encodeURIComponent(url)}`,
      icon: (
        <>
          <path d="M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10z" />
          <path d="M3 7l9 6l9 -6" />
        </>
      ),
    },
  ];

  return (
    <div className="border-b border-cloud">
      <Container className="flex flex-col gap-4 py-5 md:flex-row md:items-center md:justify-between">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-3 gap-y-1 text-small text-dusk">
            {[{ label: "Home", href: "/" }, ...crumbs].map((crumb, i) => (
              <li key={crumb.label} className="flex items-center gap-3">
                {i > 0 && <Arrow />}
                {crumb.href ? (
                  <Link href={crumb.href} className="transition-colors hover:text-ink">
                    {crumb.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="font-medium text-ink">
                    {crumb.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <div className="flex items-center gap-4">
          <span className="text-small text-dusk">Share this:</span>
          <ul className="flex items-center gap-1">
            {share.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target={s.label === "Email" ? undefined : "_blank"}
                  rel={s.label === "Email" ? undefined : "noopener noreferrer"}
                  aria-label={`Share on ${s.label}${s.label === "Email" ? "" : " (opens in a new tab)"}`}
                  className="flex size-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-mist hover:text-terracotta-deep"
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="size-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {s.icon}
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </div>
  );
}

function Arrow() {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="size-3.5 text-dusk"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 8h12M9 3l5 5-5 5" />
    </svg>
  );
}
