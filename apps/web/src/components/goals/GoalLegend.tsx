import { STATES } from "./goalScoreView";

export function GoalLegend() {
  return (
    <p
      className="so-secondary"
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        columnGap: "0.9rem",
        fontSize: "0.8rem",
        margin: 0,
      }}
    >
      {[...STATES, { label: "Open", color: "var(--so-field)" }].map((state) => (
        <span key={state.label} style={{ whiteSpace: "nowrap" }}>
          <span aria-hidden="true" style={{ color: state.color }}>
            ●{" "}
          </span>
          {state.label}
        </span>
      ))}
    </p>
  );
}
