import { ActivityRings, Card, InfoTip, StatTile } from "@super-os/ui";
import type { useTaskHealthCharts } from "./useTaskHealthCharts";

type TaskHealthHeroProps = Pick<
  ReturnType<typeof useTaskHealthCharts>,
  "ringRows" | "rings" | "stats"
>;

export function TaskHealthHero({ ringRows, rings, stats }: TaskHealthHeroProps) {
  return (
    <div className="reports-hero-grid">
      <Card>
        <InfoTip
          corner
          label="About Task health"
          text="Done rate: share of all tasks marked done. On-time rate: done tasks with a due date finished on or before it. Today cleared: Today tasks done today."
        />
        <div className="reports-rings-card">
          <ActivityRings rings={rings} size={116} ariaLabel="Task health rings" />
          <div className="reports-rings-legend">
            <h2 className="so-heading-section reports-card-head" style={{ margin: 0 }}>
              Task health
            </h2>
            {ringRows.map((row) => (
              <div key={row.id} className="reports-ring-row">
                <span>
                  <span className="reports-ring-dot" style={{ background: row.color }} />
                  {row.label}
                </span>
                <strong>{row.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div className="reports-stats">
        {stats.map((stat) => (
          <StatTile key={stat.label} label={stat.label} value={stat.value} info={stat.info} />
        ))}
      </div>
    </div>
  );
}
