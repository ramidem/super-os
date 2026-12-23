import type { SegmentedOption } from "@super-os/ui";
import type { BuJoType, GtdTask } from "./staticTasks";
import { toLocalIsoDate } from "./taskFilters";

export type GtdTab =
  "inbox" | "today" | "next" | "scheduled" | "waiting" | "collections" | "someday" | "archive";

export const VALID_GTD_TABS = new Set<GtdTab>([
  "inbox",
  "today",
  "next",
  "scheduled",
  "waiting",
  "collections",
  "someday",
  "archive",
]);

export function getCurrentIsoWeek(date: Date = new Date()): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

export function getInboxCount(tasks: GtdTask[]): number {
  return tasks.filter(
    (t) =>
      (t.type !== "task" || t.status === "open") && (t.folder ?? "Inbox").toLowerCase() === "inbox",
  ).length;
}

export function buildGtdTabs(): SegmentedOption<GtdTab>[] {
  return [
    { value: "inbox", label: "Inbox" },
    { value: "today", label: "Today" },
    { value: "next", label: "Next" },
    { value: "scheduled", label: "Scheduled" },
    { value: "waiting", label: "Waiting" },
    { value: "collections", label: "Collections" },
    { value: "someday", label: "Someday" },
    { value: "archive", label: "Archive" },
  ];
}

export const GTD_EMPTY_COPY: Record<GtdTab, { title: string; description: string }> = {
  inbox: { title: "Inbox zero", description: "Capture a task, event, or note above." },
  today: { title: "Clear today", description: "No flagged or due-today items." },
  next: { title: "No next actions", description: "Clarify items from Inbox into Next." },
  scheduled: { title: "Nothing scheduled", description: "Items with dates or alarms appear here." },
  waiting: { title: "Nothing waiting", description: "Delegated items with an owner appear here." },
  collections: {
    title: "No collections",
    description: "Tasks in Collections or with subtasks appear here.",
  },
  someday: { title: "Someday is empty", description: "Park ideas here for weekly review." },
  archive: { title: "Archive is empty", description: "Done and dropped items appear here." },
};

export function extractContextTags(tasks: GtdTask[]): string[] {
  const tags = new Set<string>();
  for (const task of tasks) {
    if (task.type === "task" && task.status !== "open") continue;
    for (const tag of task.tags ?? []) tags.add(tag);
  }
  return Array.from(tags).sort();
}

function excludeNestedChildren(list: GtdTask[]): GtdTask[] {
  const listIds = new Set(list.map((t) => t.id));
  return list.filter((t) => !t.parentId || !listIds.has(t.parentId));
}

export function filterGtdTasks(
  tasks: GtdTask[],
  tab: GtdTab,
  contextFilter: string,
  now: Date = new Date(),
): GtdTask[] {
  if (tab === "archive") {
    return excludeNestedChildren(
      tasks.filter((task) => task.type === "task" && task.status !== "open"),
    );
  }

  const todayIso = toLocalIsoDate(now);
  let list = tasks.filter((task) => task.type !== "task" || task.status === "open");

  if (tab === "inbox") {
    list = list.filter((t) => (t.folder ?? "Inbox").toLowerCase() === "inbox");
  } else if (tab === "today") {
    list = list.filter(
      (t) =>
        Boolean(t.flagged) ||
        (t.type === "task" && (t.priority === "P0" || Boolean(t.due && t.due <= todayIso))) ||
        (t.type === "event" && t.startDate.slice(0, 10) <= todayIso),
    );
  } else if (tab === "next") {
    list = list.filter((t) => (t.folder ?? "").toLowerCase() === "next");
  } else if (tab === "scheduled") {
    list = list.filter(
      (t) =>
        (t.folder ?? "").toLowerCase() === "scheduled" ||
        (t.type === "task" &&
          Boolean(t.startDate || t.due || t.alarms?.length || t.recurrenceRule)) ||
        t.type === "event",
    );
  } else if (tab === "waiting") {
    list = list.filter((t) => (t.folder ?? "").toLowerCase() === "waiting" || Boolean(t.owner));
  } else if (tab === "collections") {
    const parentIds = new Set(
      list.map((t) => t.parentId).filter((id): id is string => Boolean(id)),
    );
    list = list.filter(
      (t) =>
        (t.folder ?? "").toLowerCase() === "collections" ||
        (t.folder ?? "").toLowerCase() === "projects" ||
        Boolean(t.parentId) ||
        parentIds.has(t.id),
    );
  } else if (tab === "someday") {
    list = list.filter((t) => (t.folder ?? "").toLowerCase() === "someday");
  }

  if (contextFilter === "flagged") {
    list = list.filter((t) => Boolean(t.flagged));
  } else if (contextFilter !== "all") {
    list = list.filter((t) => t.tags?.includes(contextFilter));
  }
  return excludeNestedChildren(list);
}

export function parseQuickCapture(raw: string): {
  title: string;
  entryType: BuJoType;
  tags: string[];
  owner?: string;
  due?: string;
} {
  let entryType: BuJoType = "task";
  let text = raw.trim();

  if (text.startsWith("o ")) {
    entryType = "event";
    text = text.slice(2).trim();
  } else if (text.startsWith("- ")) {
    entryType = "note";
    text = text.slice(2).trim();
  } else if (text.startsWith("• ")) {
    text = text.slice(2).trim();
  }

  const tags: string[] = [];
  let owner: string | undefined;
  let due: string | undefined;

  const parts = text.split(/\s+/).filter((token) => {
    if (token.startsWith("#") && token.length > 1) {
      tags.push(token.slice(1).toLowerCase());
      return false;
    }
    if (token.startsWith("@") && token.length > 1) {
      owner = token.slice(1);
      return false;
    }
    if (token.startsWith("!") && token.length > 1) {
      const val = token.slice(1).toLowerCase();
      due = val === "today" ? toLocalIsoDate(new Date()) : val;
      return false;
    }
    return true;
  });

  return {
    title: parts.join(" ").trim() || text,
    entryType,
    tags,
    owner,
    due,
  };
}
