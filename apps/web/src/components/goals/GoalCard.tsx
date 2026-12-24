import type { GoalReport } from "@super-os/contracts";
import { Badge, BarRow, Card, ChevronDownIcon, EmptyState } from "@super-os/ui";
import { GoalMenu } from "./GoalMenu";
import { GoalRing } from "./GoalRing";
import { GoalWeekSheet } from "./GoalWeekSheet";
import { goalPosition, localDate, shortDate } from "./goalDates";
import { goalsCardView } from "./goalsCardView";
import { barParts, countsLabel, percentOf, statesDetail } from "./goalScoreView";
import { useGoalCard } from "./useGoalCard";

const WEEKS_SHOWN = 8;
const OWN_CLICK = "button, a, input, dialog, [popover]";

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
  const empty = goal.totalWeeks - goal.weeksPlanned;
  const advice = goalsCardView([goal], localDate()).advice?.message;

  return (
    <Card
      id={`goal-${goal.id}`}
      className={`${onToggle ? "goal-toggles" : ""} ${linked ? "goal-linked" : ""}`}
      onClick={(event) => {
        // Pointer shortcut; the chevron button stays the keyboard control.
        if (!(event.target as Element).closest(OWN_CLICK)) onToggle?.();
      }}
    >
      <div className="goal-card">
        <div className="goal-head">
          <GoalRing score={total} week={goal.weeks.at(-1)} advice={advice} />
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
            <span className="so-secondary goal-meta">
              {goal.result
                ? `${goal.result.current}/${goal.result.target} ${goal.result.unit} · `
                : null}
              {goalPosition(goal.startDate, goal.endDate)} · ends {shortDate(goal.endDate)}
              {empty > 0 ? ` · ${empty} ${empty === 1 ? "week" : "weeks"} empty` : null}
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
          {goal.weeks.length ? (
            <div className="so-bar-list">
              {goal.weeks.slice(-WEEKS_SHOWN).map((week) => (
                <BarRow
                  key={week.week}
                  label={`Week ${week.week}`}
                  valueLabel={
                    <span className="goal-week-value">
                      <span>{countsLabel(week)}</span>
                      <span className="so-secondary">
                        {week.planned ? `${percentOf(week)}%` : null}
                      </span>
                    </span>
                  }
                  detail={statesDetail(week)}
                  percent={percentOf(week) ?? 0}
                  segments={barParts(week)}
                  onSelect={() => openWeek(week.week)}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Not started yet"
              description={`Starts ${shortDate(goal.startDate)}. Weeks show here once it begins.`}
            />
          )}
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
