import type { AlertTone } from "@super-os/ui";
import type { DailyFlowPoint } from "./taskMetricsUtils";

interface FlowWeek {
  created: number;
  completed: number;
  dropped: number;
  /** Created minus done or dropped. */
  pile: number;
  busiestCreated: DailyFlowPoint;
  busiestCompleted: DailyFlowPoint;
}

interface Rule {
  when: (week: FlowWeek) => boolean;
  tone: AlertTone;
  message: (week: FlowWeek) => string;
}

/** The first match wins, so the last rule catches every shrinking pile. */
const RULES: Rule[] = [
  {
    when: (w) => !w.created && !w.completed && !w.dropped,
    tone: "info",
    message: () => "Quiet week. Pick one task and finish it today.",
  },
  {
    when: (w) => !w.completed && w.pile > 0,
    tone: "danger",
    message: (w) => `${w.created} added, none finished. Start with the smallest.`,
  },
  {
    when: (w) => w.pile >= 10,
    tone: "danger",
    message: (w) => `${w.pile} more added than cleared. Park or drop some.`,
  },
  {
    when: (w) => w.pile > 0 && w.created >= 10 && w.busiestCreated.created >= w.created * 0.6,
    tone: "warn",
    message: (w) => `Big capture on ${w.busiestCreated.label}. Sort it before adding more.`,
  },
  {
    when: (w) => w.pile > 0,
    tone: "warn",
    message: () => "Adding faster than clearing. Finish one before adding one.",
  },
  {
    when: (w) => !w.pile && w.completed >= 5 && w.busiestCompleted.completed >= w.completed * 0.8,
    tone: "info",
    message: (w) => `Most got done on ${w.busiestCompleted.label}. Try a few each day.`,
  },
  {
    when: (w) => !w.pile,
    tone: "info",
    message: () => "Even week. Finish one extra to shrink the pile.",
  },
  {
    when: () => true,
    tone: "success",
    message: (w) => `${-w.pile} fewer open. Keep this pace.`,
  },
];

export function flowAdvice(days: DailyFlowPoint[]) {
  const sum = (key: "created" | "completed" | "dropped") =>
    days.reduce((total, day) => total + day[key], 0);
  const busiest = (key: "created" | "completed") =>
    days.reduce((best, day) => (day[key] > best[key] ? day : best));
  const created = sum("created");
  const completed = sum("completed");
  const dropped = sum("dropped");
  const week: FlowWeek = {
    created,
    completed,
    dropped,
    pile: created - completed - dropped,
    busiestCreated: busiest("created"),
    busiestCompleted: busiest("completed"),
  };
  const { tone, message } = RULES.find((rule) => rule.when(week))!;
  return { tone, message: message(week) };
}
