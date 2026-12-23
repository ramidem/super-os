import type { GoalReport } from "@super-os/contracts";
import { Badge, BarRow, Card, ChevronDownIcon } from "@super-os/ui";
import { GoalMenu } from "./GoalMenu";
import { GoalRing } from "./GoalRing";
import { GoalWeekSheet } from "./GoalWeekSheet";
import { goalPosition, shortDate } from "./goalDates";
import { barParts, countsLabel, percentOf, statesDetail } from "./goalScoreView";
import { useGoalCard } from "./useGoalCard";

const WEEKS_SHOWN = 8;

export function GoalCard({
  apiBase,
  goal,
  expanded,
  linked,
  onToggle,
  onEdit,
  onDelete,
}: {
  apiBase: string;
  goal: GoalReport;
  /** Without onToggle the weeks always show. */
  expanded?: boolean;
  linked?: boolean;
  onToggle?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  const { total, weeksId, selected, openWeek, closeWeek } = useGoalCard(goal);
  const showWeeks = !onToggle || expanded;

  return (
    <Card id={`goal-${goal.id}`} className={linked ? "goal-linked" : ""}>
      <div className="goal-card">
        <div className="goal-head">
          <GoalRing score={total} week={goal.weeks.at(-1)} />
          <div className="goal-head-title">
            <h2 className="so-heading-section" style={{ margin: 0 }}>
              {goal.title}
            </h2>
            <div className="goal-tags">
              <span className="so-secondary goal-meta">
                {total.done} of {total.planned} done
              </span>
              {goal.tags.map((tag) => (
                <Badge key={tag} tone="accent" className="tasks-tag-badge">
                  #{tag}
                </Badge>
              ))}
            </div>
            <span className="so-secondary goal-meta">
              {goalPosition(goal.startDate, goal.endDate)} · ends {shortDate(goal.endDate)}
            </span>
          </div>
          {onEdit && onDelete ? (
            <div className="goal-head-actions">
              <GoalMenu title={goal.title} onEdit={onEdit} onDelete={onDelete} />
              <button
                type="button"
                className="goal-icon-button goal-weeks-toggle"
                aria-expanded={showWeeks}
                aria-controls={weeksId}
                aria-label={`Weekly progress for ${goal.title}`}
                onClick={onToggle}
              >
                <ChevronDownIcon />
              </button>
            </div>
          ) : null}
        </div>
        <div id={weeksId} className="goal-weeks" hidden={!showWeeks}>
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
