"use client";

import { useId } from "react";
import { GOAL_TARGET_PERCENT, type GoalCounts, type GoalWeekScore } from "@super-os/contracts";
import { grade, percentOf, ringGradient, statesDetail } from "./goalScoreView";

export function GoalRing({
  score,
  week,
  advice,
}: {
  score: GoalCounts;
  week?: GoalWeekScore;
  advice?: string;
}) {
  const id = useId();
  const percent = percentOf(score);
  const text = percent === null ? "—" : `${percent}%`;
  const { tone, label } = grade(score);

  return (
    <>
      <button
        type="button"
        className={`goal-ring goal-ring-${tone}`}
        popoverTarget={id}
        aria-label={`${text}, ${label}: ${statesDetail(score)}`}
      >
        <span className="goal-ring-track" style={{ background: ringGradient(score) }} />
        <strong>
          {percent ?? "—"}
          {percent === null ? null : <sup>%</sup>}
        </strong>
      </button>
      <div id={id} popover="auto" className="goal-popover goal-tip">
        <strong>{label}</strong>
        {week?.planned ? (
          <span>
            {week.done} of {week.planned} this week · target {GOAL_TARGET_PERCENT}%
          </span>
        ) : null}
        {advice ? <span className="so-secondary">{advice}</span> : null}
      </div>
    </>
  );
}
