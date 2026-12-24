"use client";

import { useState } from "react";
import type { CreateGoalInput, GoalEntity } from "@super-os/contracts";
import { Alert, Button, Sheet } from "@super-os/ui";
import { localDate } from "./goalDates";
import { tooManyGoals } from "./goalsAdvice";
import { useGoalForm } from "./useGoalForm";

const RESULT_FIELDS = [
  { field: "target", label: "Target", type: "number", min: 1, step: "any", placeholder: "5" },
  { field: "current", label: "So far", type: "number", min: 0, step: "any", placeholder: "0" },
  { field: "unit", label: "Unit", type: "text", placeholder: "clients" },
] as const;

export function GoalSheet({
  goal,
  runningCount,
  open,
  onClose,
  onSave,
}: {
  goal: GoalEntity | null;
  runningCount: number;
  open: boolean;
  onClose: () => void;
  onSave: (input: CreateGoalInput) => Promise<unknown>;
}) {
  const form = useGoalForm({ goal, onSave, onClose });
  // Kept from opening, so saving the 3rd goal does not flash the warning.
  const [running] = useState(runningCount);

  return (
    <Sheet open={open} onClose={onClose} title={goal ? "Edit goal" : "New goal"} hideClose>
      <form className="tasks-sheet-form" onSubmit={(e) => void form.handleSubmit(e)}>
        {form.error ? (
          <Alert tone="danger" role="alert">
            {form.error}
          </Alert>
        ) : null}
        {!goal && running >= 3 ? <Alert tone="warn">{tooManyGoals(running + 1)}</Alert> : null}
        <div className="tasks-inspector">
          <div className="tasks-inspector-card">
            <div className="tasks-inspector-row">
              <input
                type="text"
                className="tasks-inspector-input"
                aria-label="Goal"
                placeholder="Goal, e.g. Land 2 clients"
                value={form.values.title}
                onChange={(e) => form.set("title")(e.target.value)}
                required
                autoComplete="off"
              />
            </div>
          </div>

          <div className="tasks-inspector-section">
            <div className="tasks-inspector-card">
              <label className="tasks-inspector-row">
                <span className="tasks-inspector-label"># Tags</span>
                <input
                  type="text"
                  className="tasks-inspector-input tasks-inspector-input-right"
                  placeholder="clients sales"
                  value={form.values.tags}
                  onChange={(e) => form.set("tags")(e.target.value)}
                  required
                  autoComplete="off"
                  autoCapitalize="none"
                />
              </label>
              <label className="tasks-inspector-row">
                <span className="tasks-inspector-label">Ends on</span>
                <input
                  type="date"
                  className="tasks-inspector-input tasks-inspector-date"
                  min={goal?.startDate ?? localDate()}
                  value={form.values.endDate}
                  onChange={(e) => form.set("endDate")(e.target.value)}
                  required
                />
              </label>
            </div>
            <span className="tasks-inspector-heading">
              Tasks with any of these #tags count. Separate with spaces.
            </span>
          </div>

          <div className="tasks-inspector-section">
            <div className="tasks-inspector-card">
              {RESULT_FIELDS.map(({ field, label, ...input }) => (
                <label key={field} className="tasks-inspector-row">
                  <span className="tasks-inspector-label">{label}</span>
                  <input
                    {...input}
                    className="tasks-inspector-input tasks-inspector-input-right"
                    value={form.values[field]}
                    onChange={(e) => form.set(field)(e.target.value)}
                    autoComplete="off"
                  />
                </label>
              ))}
            </div>
            <span className="tasks-inspector-heading">
              Optional. The real result, shown beside the score.
            </span>
          </div>
        </div>
        <div className="tasks-sheet-actions">
          <Button type="button" variant="soft" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="accent" disabled={form.submitting}>
            {form.submitting ? "Saving…" : goal ? "Save" : "Create goal"}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
