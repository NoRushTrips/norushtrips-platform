// Publishing lifecycle for any content record (ADR-012). The database guard enforces the
// ADMIN-only rule too; this check gives a clear message first.
import { can } from "@norush/auth";
import { PUBLISH_ACTIONS, type PublishAction, type PublishStatus } from "@norush/domain";
import { repositoryFailure, type FormState } from "./forms";
import { requirePermission } from "./staff";

export async function applyPublishAction(
  action: PublishAction,
  record: {
    /** Name used in messages, e.g. "tour". */
    thing: string;
    currentStatus: () => Promise<PublishStatus | undefined>;
    setStatus: (status: PublishStatus) => Promise<void>;
  },
): Promise<FormState> {
  const staff = await requirePermission("content.edit");
  const rule = PUBLISH_ACTIONS[action];
  if (rule.adminOnly && !can(staff.roles, "content.publish")) {
    return { message: "Only an ADMIN can do that." };
  }
  const status = await record.currentStatus();
  if (!status) return { message: `This ${record.thing} no longer exists.` };
  if (!rule.from.includes(status)) {
    return { message: `A ${status} ${record.thing} cannot be moved with “${rule.label}”.` };
  }
  try {
    await record.setStatus(rule.to);
  } catch (error) {
    return repositoryFailure(error);
  }
  return { ok: true, message: `${rule.label}: done.` };
}
