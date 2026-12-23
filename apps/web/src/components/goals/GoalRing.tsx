import type { GoalCounts } from "@super-os/contracts";
import { percentOf, ringGradient, statesDetail } from "./goalScoreView";

export function GoalRing({ score }: { score: GoalCounts }) {
  const percent = percentOf(score);
  const text = percent === null ? "—" : `${percent}%`;
  const detail = `${text} of the goal: ${statesDetail(score)}`;

  return (
    <div className="goal-ring" role="img" aria-label={detail} title={detail}>
      <span className="goal-ring-track" style={{ background: ringGradient(score) }} />
      <strong>{text}</strong>
    </div>
  );
}
