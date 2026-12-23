import { STATES } from "./goalScoreView";

export function GoalLegend() {
  return (
    <p className="so-secondary" style={{ fontSize: "0.8rem", margin: 0, textAlign: "end" }}>
      {[...STATES, { label: "Open", color: "var(--so-field)" }].map((state) => (
        <span key={state.label} style={{ marginRight: "0.9rem", whiteSpace: "nowrap" }}>
          <span aria-hidden="true" style={{ color: state.color }}>
            ●{" "}
          </span>
          {state.label}
        </span>
      ))}
    </p>
  );
}
