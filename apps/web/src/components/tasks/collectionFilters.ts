import type { CollectionEntity, CollectionFilterRules } from "@super-os/contracts";
import type { GtdTask } from "./staticTasks";
import { toLocalIsoDate } from "./taskFilters";

export function hasFilterRules(rules?: CollectionFilterRules | null): boolean {
  if (!rules) return false;
  return Boolean(
    rules.type?.length ||
    rules.status?.length ||
    rules.folder?.length ||
    rules.priority?.length ||
    rules.tags?.length ||
    rules.flagged !== undefined ||
    rules.owner ||
    rules.dueWindow,
  );
}

function matchesDueWindow(
  entry: GtdTask,
  dueWindow: NonNullable<CollectionFilterRules["dueWindow"]>,
  now: Date,
): boolean {
  const due = entry.type === "task" ? entry.due : null;
  const todayIso = toLocalIsoDate(now);
  if (dueWindow === "none") return !due;
  if (!due) return false;
  if (dueWindow === "overdue") return due < todayIso;
  if (dueWindow === "today") return due === todayIso;
  const weekEnd = new Date(now);
  weekEnd.setDate(weekEnd.getDate() + 7);
  return due >= todayIso && due <= toLocalIsoDate(weekEnd);
}

export function matchesCollection(
  entry: GtdTask,
  collection: CollectionEntity,
  now: Date = new Date(),
): boolean {
  if (collection.entryIds?.includes(entry.id)) return true;

  const rules = collection.filterRules;
  if (!hasFilterRules(rules) || !rules) return false;

  if (rules.type?.length && !rules.type.includes(entry.type)) return false;

  if (rules.status?.length) {
    const status = entry.type === "task" ? entry.status : "open";
    if (!rules.status.includes(status)) return false;
  }

  if (rules.folder?.length) {
    const entryFolder = (entry.folder ?? "Inbox").toLowerCase();
    const allowed = rules.folder.map((f) => f.toLowerCase());
    if (!allowed.includes(entryFolder)) return false;
  }

  if (rules.priority?.length) {
    if (entry.type !== "task" || !rules.priority.includes(entry.priority)) {
      return false;
    }
  }

  if (rules.tags?.length) {
    const entryTags = new Set(entry.tags ?? []);
    if (!rules.tags.some((t) => entryTags.has(t))) return false;
  }

  if (rules.flagged !== undefined && Boolean(entry.flagged) !== rules.flagged) {
    return false;
  }

  if (rules.owner) {
    if ((entry.owner ?? "").toLowerCase() !== rules.owner.toLowerCase()) {
      return false;
    }
  }

  if (rules.dueWindow && !matchesDueWindow(entry, rules.dueWindow, now)) {
    return false;
  }

  return true;
}

export function filterEntriesByCollection(
  entries: GtdTask[],
  collection: CollectionEntity,
  now: Date = new Date(),
): GtdTask[] {
  return entries.filter((entry) => matchesCollection(entry, collection, now));
}
