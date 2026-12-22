'use client';

import {
  BarChart,
  Card,
  DonutChart,
  LineChart,
  Sparkline,
  StatTile,
} from '@super-os/ui';

export function ChartsShowcase() {
  return (
    <section>
      <h2 className="so-heading-section">Graphs &amp; Data Visualization</h2>
      <div className="design-grid">
        <div className="design-grid-3">
          <Card className="stack-sm">
            <div className="so-stat-label">Weekly Spend</div>
            <div className="so-stat-val so-c-move">14,200</div>
            <Sparkline
              values={[2400, 1850, 2900, 1400, 2100, 1950, 1600]}
              color="var(--so-move)"
              label="Weekly spend trend"
            />
          </Card>
          <Card className="stack-sm">
            <div className="so-stat-label">Savings Growth</div>
            <div className="so-stat-val so-c-exercise">+18.4%</div>
            <Sparkline
              values={[10, 12, 11, 14, 15, 17, 18.4]}
              color="var(--so-exercise)"
              label="Savings growth trend"
            />
          </Card>
          <Card className="stack-sm">
            <div className="so-stat-label">Focus Hours</div>
            <div className="so-stat-val so-c-stand">32.5h</div>
            <Sparkline
              values={[3.5, 5.2, 4.8, 6.0, 4.1, 4.9, 4.0]}
              color="var(--so-stand)"
              label="Focus hours trend"
            />
          </Card>
        </div>

        <div className="design-grid-2">
          <Card className="stack-sm">
            <div className="so-stat-label">Monthly Velocity (BarChart)</div>
            <BarChart
              data={[
                { label: 'Jul', value: 42 },
                { label: 'Aug', value: 58 },
                { label: 'Sep', value: 51 },
                { label: 'Oct', value: 74, color: 'var(--so-stand)' },
                { label: 'Nov', value: 66 },
                { label: 'Dec', value: 89, color: 'var(--so-exercise)' },
              ]}
              label="Monthly completed tasks bar chart"
            />
          </Card>

          <Card className="stack-sm">
            <div className="so-stat-label">Budget Allocation (DonutChart)</div>
            <DonutChart
              centerValue="100%"
              centerLabel="Budget"
              label="Budget allocation donut chart"
              segments={[
                { label: 'Housing', value: 38, color: 'var(--so-move)' },
                { label: 'Savings', value: 26, color: 'var(--so-exercise)' },
                { label: 'Living', value: 22, color: 'var(--so-stand)' },
                { label: 'Debt Payoff', value: 14, color: 'var(--so-purple)' },
              ]}
            />
          </Card>
        </div>

        <Card className="stack-sm">
          <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
            <div className="so-stat-label">Net Savings Trajectory (LineChart with Goal)</div>
            <StatTile label="Target" value="50k" tone="exercise" />
          </div>
          <LineChart
            values={[22, 28, 31, 37, 42, 49, 54]}
            labels={['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']}
            goal={50}
            color="var(--so-stand)"
            label="Net savings trajectory versus 50k target"
          />
        </Card>
      </div>
    </section>
  );
}
