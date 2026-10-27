import type { ReactNode } from "react";
import { Container, Heading, Text } from "@norush/ui";
import { SectionTabs } from "./SectionTabs";
import { StickyUntil } from "./StickyUntil";

/**
 * The body of a journey or destination page (owner decisions, 23–26 October 2026), on a white
 * page: the About card and a lead (the journey's Overview, or an introduction) at full width; then section tabs that pin below
 * the navigation and the sections, beside a sidebar that starts level with the first section and
 * pins just below the tabs. On small screens the sidebar sits after the About card.
 *
 * `wide` sections follow the others at full width (owner decision, 26 October 2026, for journeys:
 * everything after the itinerary). They run across the sidebar's column, and the sidebar stops
 * pinning where they begin. The section tabs keep pinning through them.
 */
const SIDEBAR_END = "detail-sidebar-end";

export function DetailBody({
  about,
  lead,
  tabs,
  tabsLabel,
  tabsRevealAfter,
  sidebar,
  sidebarAfter,
  sidebarLabel,
  children,
  wide,
}: {
  about: ReactNode;
  /** Full width after the About card: the journey's Overview, or a <DetailIntro>. */
  lead?: ReactNode;
  tabs: { id: string; label: string }[];
  tabsLabel: string;
  /** Hide the tabs until this share of a section has scrolled past (see SectionTabs). */
  tabsRevealAfter?: { sectionId: string; share: number };
  sidebar: ReactNode;
  /**
   * Below the pinned sidebar card, in the page flow: shown on arrival, then it slides up behind
   * the pinned card, so a tall sidebar never runs off the bottom of the screen.
   */
  sidebarAfter?: ReactNode;
  sidebarLabel: string;
  children: ReactNode;
  wide?: ReactNode;
}) {
  return (
    <Container className="pt-10 pb-16">
      {/* Full width: the About card and the lead (overview or introduction). */}
      {about}
      <div className="flex flex-col gap-5 pt-5 lg:hidden">
        {sidebar}
        {sidebarAfter}
      </div>
      {lead && <div className="pb-8">{lead}</div>}

      {/* Split: tabs and the main sections beside the sticky sidebar. */}
      <div className="grid gap-x-12 lg:grid-cols-[minmax(0,1fr)_24rem] xl:gap-x-16">
        <div className="min-w-0">
          <SectionTabs sections={tabs} label={tabsLabel} revealAfter={tabsRevealAfter} />
          {children}
          {/* The sidebar stops pinning here. */}
          <div id={SIDEBAR_END} aria-hidden="true" />
          {/* Wide sections reach across the sidebar column: its width plus the gap. */}
          {wide && <div className="lg:-mr-[27rem] xl:-mr-[28rem]">{wide}</div>}
        </div>
        {/* Starts level with the top of the first section. When the tabs appear later they take no
            space, so the first section's band padding (md:py-10 in Band.tsx) is the offset;
            otherwise the sidebar clears the tabs bar too. */}
        <aside
          aria-label={sidebarLabel}
          className={
            tabsRevealAfter
              ? "hidden pt-10 lg:block"
              : "hidden pt-[calc(var(--subnav-h)+2rem)] lg:block"
          }
        >
          <StickyUntil markerId={SIDEBAR_END}>
            {/* Pins just below the section tabs, which span the full width while pinned. */}
            <div className="sticky top-[calc(var(--nav-bottom)+var(--subnav-h)+1.5rem)] z-10">
              {sidebar}
            </div>
            {sidebarAfter && <div className="relative pt-5 pb-12">{sidebarAfter}</div>}
          </StickyUntil>
        </aside>
      </div>
    </Container>
  );
}

/** A heading and a short introduction, as a page's lead. */
export function DetailIntro({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 pt-14">
      <Heading size="h2">{title}</Heading>
      <Text size="body-lg" className="max-w-3xl">
        {children}
      </Text>
    </div>
  );
}
