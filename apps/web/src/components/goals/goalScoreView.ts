import { GOAL_TARGET_PERCENT, type GoalCounts, type GoalWeekScore } from "@super-os/contracts";

export const percentOf = ({ done, planned }: GoalCounts) =>
  planned ? Math.round((done / planned) * 100) : null;

export const CLOSE_PERCENT = 60;

export function grade(score: GoalCounts) {
  const percent = percentOf(score);
  if (percent === null) return { tone: "none", label: "Nothing to score yet" };
  if (percent >= GOAL_TARGET_PERCENT) return { tone: "pass", label: "On track" };
  if (percent >= CLOSE_PERCENT) return { tone: "close", label: "Close" };
  return { tone: "behind", label: "Behind" };
}

export const STATES = [
  { key: "done", label: "Done", color: "var(--so-exercise)" },
  { key: "migrated", label: "Migrated", color: "var(--so-warn)" },
  { key: "dropped", label: "Dropped", color: "var(--so-danger)" },
] as const;

/** Bar parts per task state. Open work is the empty rest of the track. */
export function barParts(score: GoalCounts) {
  const total = score.planned + score.dropped;
  return STATES.map(({ key, color }) => ({
    color,
    percent: total ? (score[key] / total) * 100 : 0,
  }));
}

export const countsLabel = ({ done, planned }: GoalCounts) =>
  planned ? `${done}/${planned}` : "—";

export const statesDetail = ({ done, migrated, dropped }: GoalCounts) =>
  `${done} done, ${migrated} migrated, ${dropped} dropped`;

/** Every started week added up. */
export const totalScore = (weeks: GoalWeekScore[]): GoalCounts =>
  weeks.reduce(
    (sum, week) => ({
      done: sum.done + week.done,
      planned: sum.planned + week.planned,
      migrated: sum.migrated + week.migrated,
      dropped: sum.dropped + week.dropped,
    }),
    { done: 0, planned: 0, migrated: 0, dropped: 0 },
  );

/** The same colored parts as a bar, drawn as a circle. The rest is open. */
export function ringGradient(score: GoalCounts): string {
  let end = 0;
  const stops = barParts(score).map(({ percent, color }) => {
    const start = end;
    end += percent;
    return `${color} ${start}% ${end}%`;
  });
  return `conic-gradient(${[...stops, `var(--so-field) ${end}% 100%`].join(", ")})`;
}
