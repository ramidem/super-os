import type { TaskRecurrenceRule } from "@super-os/contracts";

export function addRecurrence(isoDate: string, rule: TaskRecurrenceRule): string {
  const base = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`);
  const step = Math.max(1, rule.interval ?? 1);
  if (rule.frequency === "daily") base.setUTCDate(base.getUTCDate() + step);
  else if (rule.frequency === "weekly") base.setUTCDate(base.getUTCDate() + step * 7);
  else if (rule.frequency === "monthly") base.setUTCMonth(base.getUTCMonth() + step);
  else if (rule.frequency === "yearly") base.setUTCFullYear(base.getUTCFullYear() + step);
  return base.toISOString().slice(0, 10);
}
