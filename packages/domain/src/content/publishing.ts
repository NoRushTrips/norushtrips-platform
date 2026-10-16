// Publishing lifecycle shared by tours and destinations (ADR-012). The database enforces the
// ADMIN-only rule as well (guard_publishing trigger).

export const PUBLISH_STATUSES = ["draft", "review", "published", "archived"] as const;
export type PublishStatus = (typeof PUBLISH_STATUSES)[number];

export type PublishAction =
  "submitForReview" | "returnToDraft" | "publish" | "unpublish" | "archive";

/** Target status for each action, and whether only an ADMIN may take it. */
export const PUBLISH_ACTIONS: Record<
  PublishAction,
  { from: readonly PublishStatus[]; to: PublishStatus; label: string; adminOnly: boolean }
> = {
  submitForReview: { from: ["draft"], to: "review", label: "Submit for review", adminOnly: false },
  returnToDraft: { from: ["review"], to: "draft", label: "Back to draft", adminOnly: false },
  publish: {
    from: ["draft", "review", "archived"],
    to: "published",
    label: "Publish",
    adminOnly: true,
  },
  unpublish: { from: ["published"], to: "draft", label: "Unpublish", adminOnly: true },
  archive: {
    from: ["draft", "review", "published"],
    to: "archived",
    label: "Archive",
    adminOnly: true,
  },
};

export function availableActions(status: PublishStatus, isAdmin: boolean): PublishAction[] {
  return (Object.keys(PUBLISH_ACTIONS) as PublishAction[]).filter((action) => {
    const rule = PUBLISH_ACTIONS[action];
    return rule.from.includes(status) && (isAdmin || !rule.adminOnly);
  });
}
