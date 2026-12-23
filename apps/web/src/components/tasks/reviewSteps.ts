import type { GtdTask } from "./staticTasks";

export type ReviewStepId = "inbox" | "waiting" | "migrated" | "focus";

export interface ReviewStep {
  id: ReviewStepId;
  label: string;
  detail: string;
  items: GtdTask[];
}

export function buildReviewSteps(tasks: GtdTask[]): ReviewStep[] {
  const openTasks = tasks.filter((t) => t.type !== "task" || t.status === "open");
  const inboxTasks = openTasks.filter((t) => (t.folder ?? "Inbox").toLowerCase() === "inbox");
  const waitingTasks = openTasks.filter(
    (t) => (t.folder ?? "").toLowerCase() === "waiting" || Boolean(t.owner),
  );
  const migratedTasks = openTasks.filter((t) => t.type === "task" && (t.moved ?? 0) > 0);
  const flaggedTasks = openTasks.filter((t) => Boolean(t.flagged));

  return [
    {
      id: "inbox",
      label: "Get Inbox to zero",
      detail: `${inboxTasks.length} open in Inbox`,
      items: inboxTasks,
    },
    {
      id: "waiting",
      label: "Follow up on Waiting For",
      detail: `${waitingTasks.length} delegated`,
      items: waitingTasks,
    },
    {
      id: "migrated",
      label: "Review migrated items",
      detail: `${migratedTasks.length} moved before`,
      items: migratedTasks,
    },
    {
      id: "focus",
      label: "Set next week focus",
      detail: `${flaggedTasks.length} flagged`,
      items: flaggedTasks,
    },
  ];
}
