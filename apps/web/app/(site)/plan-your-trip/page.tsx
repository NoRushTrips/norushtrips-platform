import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/site/PagePlaceholder";

export const metadata: Metadata = { title: "Plan Your Trip" };

// Page in Phase 8; the enquiry flow itself is built in Phase 11.
export default function PlanYourTripPage() {
  return <PagePlaceholder title="Plan Your Trip" phase="Phase 8 · enquiry flow in Phase 11" />;
}
