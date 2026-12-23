"use client";

import Link from "next/link";
import { GOAL_TARGET_PERCENT } from "@super-os/contracts";
import { Card, InfoTip, Skeleton } from "@super-os/ui";
import { localDate } from "./goalDates";
import { GoalRing } from "./GoalRing";
import { GoalsCardRows } from "./GoalsCardRows";
import { goalsCardView } from "./goalsCardView";
import { CLOSE_PERCENT, grade, percentOf } from "./goalScoreView";
import { useGoals } from "./useGoals";

const SCORE_HELP = `Planned work done across active goals since they started. On track: ${GOAL_TARGET_PERCENT}%+. Close: ${CLOSE_PERCENT}-${GOAL_TARGET_PERCENT - 1}%. Behind: under ${CLOSE_PERCENT}%.`;

export function GoalsCard({ apiBase }: { apiBase: string }) {
  const today = localDate();
  const { goals, loading, error } = useGoals(apiBase, today);
  if (loading) return <Skeleton height={180} />;

  const view = goalsCardView(goals, today);
  const percent = percentOf(view.overall);
  const last = view.lastWeekPercent;
  const focus = view.advice?.focus;
  const { tone, label } = grade(view.overall);
  const rating = tone === "close" ? "Close to goal" : label;

  return (
    <Card>
      <InfoTip corner label="How the goal score works" text={SCORE_HELP} />
      <div className="goal-card goal-summary">
        <div className="goal-summary-head">
          {error ? null : <GoalRing score={view.overall} />}
          <div>
            <h2 className="so-heading-section" style={{ margin: 0 }}>
              Ratings{error ? null : ` · ${rating}`}
            </h2>
            {error || percent === null || last === null ? null : (
              <span className="so-secondary">
                {percent === last
                  ? "Same as last week"
                  : `${percent > last ? "Up" : "Down"} from ${last}% last week`}
              </span>
            )}
          </div>
        </div>
        {error ? (
          <p className="goal-summary-message">Couldn&apos;t load your goals. Try again shortly.</p>
        ) : (
          <>
            {view.advice ? (
              <p className="so-bubble goal-summary-bubble">{view.advice.message}</p>
            ) : null}
            {focus ? (
              <Link
                href={`/goals#goal-${focus.id}`}
                className="so-btn so-btn-outline goal-summary-action goal-summary-open"
              >
                Open {focus.title} <span aria-hidden="true">→</span>
              </Link>
            ) : null}
            {view.rows.length ? <GoalsCardRows goals={view.rows} /> : null}
          </>
        )}
        <footer className="goal-summary-footer">
          <Link href="/goals" className="so-btn so-btn-tint goal-summary-action">
            View goals
          </Link>
        </footer>
      </div>
    </Card>
  );
}
