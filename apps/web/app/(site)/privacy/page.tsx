// Privacy notice (Phase 11, ADR-016). DRAFT — needs legal review before launch, against India's
// Digital Personal Data Protection Act, 2023. Version: PRIVACY_NOTICE_VERSION in @norush/domain;
// change both together.
import type { Metadata } from "next";
import { Container } from "@norush/ui";
import { PageIntro } from "@/components/site/PageIntro";
import { getBusiness } from "@/lib/business";

export const metadata: Metadata = {
  alternates: { canonical: "/privacy" },
  title: "Privacy notice",
  description: "How NoRush uses the details you share when you plan a trip with us.",
};

const sections = [
  {
    title: "What we collect",
    body: [
      "When you send an enquiry: your name, mobile number and email, and what you tell us about your trip — where and when you would like to go, who is travelling, your preferences, budget and notes.",
      "We also note how you found us: the page you arrived on, the website that sent you and any campaign tags in the link. We do not use advertising cookies.",
    ],
  },
  {
    title: "Why we use it",
    body: [
      "Only to respond to your enquiry, plan and quote your trip, and stay in touch with you about it. By sending the form, you agree to this use.",
      "We do not sell your details or use them for unrelated marketing.",
    ],
  },
  {
    title: "Who sees it",
    body: [
      "The NoRush team working on your trip. Our technology providers store it securely on our behalf. If you book, we share only what is needed with the hotels, guides and transport providers who deliver your trip.",
    ],
  },
  {
    title: "How long we keep it",
    body: [
      "For as long as we are planning or delivering your trip, and afterwards only as long as the law requires for bookings and accounts. An enquiry that does not go ahead is deleted after two years, or sooner if you ask.",
    ],
  },
  {
    title: "Your choices",
    body: [
      "You can ask to see the details we hold about you, correct them, or have them deleted, and you can withdraw your agreement at any time. Write to {privacyEmail} and we will respond within 30 days.",
    ],
  },
];

export default async function PrivacyPage() {
  // The privacy contact comes from Business identity in the admin.
  const privacyEmail = (await getBusiness()).privacyEmail ?? "privacy@norushtrips.com";
  return (
    <>
      <PageIntro
        crumbs={[{ label: "Privacy" }]}
        title="Your details, used only for your trip."
        intro="A short, plain account of what we collect when you plan a trip with us, and what we do with it."
      />
      <section aria-label="Privacy notice" className="border-t border-cloud bg-white pb-16 lg:pb-24">
        <Container>
          {sections.map((section) => (
            <section
              key={section.title}
              className="grid gap-3 border-b border-cloud py-8 lg:grid-cols-[5fr_7fr] lg:gap-16 lg:py-10"
            >
              <h2 className="text-[1.25rem] leading-snug font-bold tracking-[-0.02em]">{section.title}</h2>
              <div className="flex max-w-[40em] flex-col gap-4 text-body leading-[1.65] text-ink">
                {section.body
                  .map((paragraph) => paragraph.replace("{privacyEmail}", privacyEmail))
                  .map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
              </div>
            </section>
          ))}
          <p className="pt-8 text-small text-dusk">Last updated 16 October 2026.</p>
        </Container>
      </section>
    </>
  );
}
