"use client";

import { ActivityRings, BarRow, Button, Card } from "@super-os/ui";

export type RingPreset = "balanced" | "closing" | "stretch";

const RING_PRESETS = {
  balanced: [
    {
      id: "move",
      label: "Budget",
      progress: 0.72,
      color: "var(--so-move)",
      trackColor: "var(--so-move-wash)",
    },
    {
      id: "exercise",
      label: "Saved",
      progress: 0.84,
      color: "var(--so-exercise)",
      trackColor: "var(--so-exercise-wash)",
    },
    {
      id: "stand",
      label: "Focus",
      progress: 0.62,
      color: "var(--so-stand)",
      trackColor: "var(--so-stand-wash)",
    },
  ],
  closing: [
    {
      id: "move",
      label: "Budget",
      progress: 0.96,
      color: "var(--so-move)",
      trackColor: "var(--so-move-wash)",
    },
    {
      id: "exercise",
      label: "Saved",
      progress: 1.0,
      color: "var(--so-exercise)",
      trackColor: "var(--so-exercise-wash)",
    },
    {
      id: "stand",
      label: "Focus",
      progress: 0.91,
      color: "var(--so-stand)",
      trackColor: "var(--so-stand-wash)",
    },
  ],
  stretch: [
    {
      id: "move",
      label: "Budget",
      progress: 0.42,
      color: "var(--so-move)",
      trackColor: "var(--so-move-wash)",
    },
    {
      id: "exercise",
      label: "Saved",
      progress: 0.55,
      color: "var(--so-exercise)",
      trackColor: "var(--so-exercise-wash)",
    },
    {
      id: "stand",
      label: "Focus",
      progress: 0.35,
      color: "var(--so-stand)",
      trackColor: "var(--so-stand-wash)",
    },
  ],
};

export function DesignHeroSection({
  ringPreset,
  onSelectPreset,
  openTaskCount,
}: {
  ringPreset: RingPreset;
  onSelectPreset: (preset: RingPreset) => void;
  openTaskCount: number;
}) {
  const activeRings = RING_PRESETS[ringPreset];

  return (
    <section>
      <h2 className="so-heading-section">Hero &amp; Activity Rings (Super Finance DNA)</h2>
      <Card>
        <div className="so-hero-grid">
          <ActivityRings rings={activeRings} ariaLabel="Super OS summary activity rings" />
          <div className="stack-sm" style={{ width: "100%" }}>
            <div className="so-stat-grid">
              <div>
                <div className="so-stat-label">Move / Budget</div>
                <div className="so-stat-val so-c-move">
                  {Math.round(activeRings[0].progress * 100)}%
                </div>
              </div>
              <div>
                <div className="so-stat-label">Exercise / Savings</div>
                <div className="so-stat-val so-c-exercise">
                  {Math.round(activeRings[1].progress * 100)}%
                </div>
              </div>
              <div>
                <div className="so-stat-label">Stand / Focus</div>
                <div className="so-stat-val so-c-stand">
                  {Math.round(activeRings[2].progress * 100)}%
                </div>
              </div>
              <div>
                <div className="so-stat-label">Open Tasks</div>
                <div className="so-stat-val so-c-tint">{openTaskCount}</div>
              </div>
            </div>
            <div className="row-wrap" style={{ marginTop: "0.25rem" }}>
              <Button
                variant={ringPreset === "stretch" ? "move" : "soft"}
                onClick={() => onSelectPreset("stretch")}
              >
                Early Day
              </Button>
              <Button
                variant={ringPreset === "balanced" ? "stand" : "soft"}
                onClick={() => onSelectPreset("balanced")}
              >
                Balanced
              </Button>
              <Button
                variant={ringPreset === "closing" ? "exercise" : "soft"}
                onClick={() => onSelectPreset("closing")}
              >
                Closing Rings
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <Card style={{ marginTop: "1rem" }}>
        <div className="stack-sm">
          <BarRow label="Housing" valueLabel="38%" percent={38} color="var(--so-move)" />
          <BarRow label="Savings" valueLabel="26%" percent={26} color="var(--so-exercise)" />
          <BarRow label="Focus Apps" valueLabel="64%" percent={64} color="var(--so-stand)" />
          <BarRow label="Avalanche" valueLabel="52%" percent={52} color="var(--so-purple)" />
        </div>
      </Card>
    </section>
  );
}
