import type { PublishStatus } from "@norush/domain";
import { cn } from "@norush/ui";

const STYLES: Record<PublishStatus, string> = {
  draft: "border border-cloud bg-white text-dusk",
  review: "border border-terracotta bg-white text-terracotta-deep",
  published: "bg-ink text-white",
  archived: "bg-cloud text-dusk",
};

const LABELS: Record<PublishStatus, string> = {
  draft: "Draft",
  review: "In review",
  published: "Published",
  archived: "Archived",
};

export function StatusBadge({ status }: { status: PublishStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-small font-medium",
        STYLES[status],
      )}
    >
      {LABELS[status]}
    </span>
  );
}
