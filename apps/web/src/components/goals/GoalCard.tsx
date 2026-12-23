import { GOAL_TARGET_PERCENT, type GoalReport } from "@super-os/contracts";
import { Badge, BarRow, Card, ChevronDownIcon } from "@super-os/ui";
import { GoalMenu } from "./GoalMenu";
import { GoalRing } from "./GoalRing";
import { GoalWeekSheet } from "./GoalWeekSheet";
import { goalPosition, shortDate } from "./goalDates";
import { barParts, countsLabel, percentOf, statesDetail, thisWeek } from "./goalScoreView";
import { useGoalCard } from "./useGoalCard";

const WEEKS_SHOWN = 8;

export function GoalCard({
  apiBase,
  goal,
  onEdit,
  onDelete,
}: {
  apiBase: string;
  goal: GoalReport;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  const { score, total, weeksId, showWeeks, toggleWeeks, selected, openWeek, closeWeek } =
    useGoalCard(goal);

  return (
    <Card>
      <div className="goal-card">
        <div className="goal-head">
          <GoalRing score={total} />
          <div className="goal-head-title">
            <h2 className="so-heading-section" style={{ margin: 0 }}>
              {goal.title}
            </h2>
            <div className="goal-tags">
              {goal.tags.map((tag) => (
                <Badge key={tag} tone="accent" className="tasks-tag-badge">
                  #{tag}
                </Badge>
              ))}
            </div>
            <div>
              <strong>
                {total.done} of {total.planned} done
              </strong>
              <span className="so-secondary">
                {" "}
                · {goalPosition(goal.startDate, goal.endDate)} · ends {shortDate(goal.endDate)}
              </span>
            </div>
          </div>
          <div className="goal-head-actions">
            {onEdit && onDelete ? (
              <GoalMenu title={goal.title} onEdit={onEdit} onDelete={onDelete} />
            ) : null}
            <button
              type="button"
              className="goal-icon-button goal-weeks-toggle"
              aria-expanded={showWeeks}
              aria-controls={weeksId}
              aria-label={`Weekly progress for ${goal.title}`}
              onClick={toggleWeeks}
            >
              <ChevronDownIcon />
            </button>
          </div>
        </div>
        <div id={weeksId} className="goal-weeks" hidden={!showWeeks}>
          <span className="so-secondary">
            {thisWeek(score)} · target {GOAL_TARGET_PERCENT}%
          </span>
          <div className="so-bar-list">
            {goal.weeks.slice(-WEEKS_SHOWN).map((week) => (
              <BarRow
                key={week.week}
                label={`Week ${week.week}`}
                valueLabel={countsLabel(week)}
                detail={statesDetail(week)}
                percent={percentOf(week) ?? 0}
                segments={barParts(week)}
                onSelect={() => openWeek(week.week)}
              />
            ))}
          </div>
        </div>
      </div>
      {selected ? (
        <GoalWeekSheet
          apiBase={apiBase}
          goal={goal}
          week={selected.week}
          open={selected.open}
          onClose={closeWeek}
        />
      ) : null}
    </Card>
  );
}
