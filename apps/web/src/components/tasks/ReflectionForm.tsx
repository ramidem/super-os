"use client";

import { useEffect, useState } from "react";
import { Button } from "@super-os/ui";

const REFLECTION_MAX = 500;

export interface ReflectionValues {
  wentWell: string;
  wentWrong: string;
  toImprove: string;
}

export function ReflectionForm({
  idPrefix,
  initialWell = "",
  initialWrong = "",
  initialImprove = "",
  submitLabel = "Save review",
  clearOnSubmit = false,
  footerStart,
  onSave,
}: {
  idPrefix: string;
  initialWell?: string;
  initialWrong?: string;
  initialImprove?: string;
  submitLabel?: string;
  clearOnSubmit?: boolean;
  footerStart?: React.ReactNode;
  onSave: (values: ReflectionValues) => void;
}) {
  const [wentWell, setWentWell] = useState(initialWell);
  const [wentWrong, setWentWrong] = useState(initialWrong);
  const [toImprove, setToImprove] = useState(initialImprove);

  useEffect(() => {
    setWentWell(initialWell);
    setWentWrong(initialWrong);
    setToImprove(initialImprove);
  }, [initialWell, initialWrong, initialImprove]);

  const hasContent = Boolean(wentWell.trim() || wentWrong.trim() || toImprove.trim());
  const isDirty =
    wentWell !== initialWell || wentWrong !== initialWrong || toImprove !== initialImprove;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      wentWell: wentWell.trim(),
      wentWrong: wentWrong.trim(),
      toImprove: toImprove.trim(),
    });
    if (clearOnSubmit) {
      setWentWell("");
      setWentWrong("");
      setToImprove("");
    }
  };

  return (
    <form className="tasks-sheet-form tasks-review-reflection" onSubmit={handleSubmit}>
      <div className="tasks-reflection-grid">
        <div className="tasks-reflection-field">
          <div className="tasks-reflection-head">
            <label htmlFor={`${idPrefix}-well`} className="so-field-label">
              What went well
            </label>
            <span className="tasks-char-count so-secondary">
              {wentWell.length}/{REFLECTION_MAX}
            </span>
          </div>
          <textarea
            id={`${idPrefix}-well`}
            className="so-input tasks-reflection-area"
            placeholder="Wins, shipped work, good habits..."
            rows={3}
            maxLength={REFLECTION_MAX}
            value={wentWell}
            onChange={(e) => setWentWell(e.target.value)}
          />
        </div>
        <div className="tasks-reflection-field">
          <div className="tasks-reflection-head">
            <label htmlFor={`${idPrefix}-wrong`} className="so-field-label">
              What went wrong
            </label>
            <span className="tasks-char-count so-secondary">
              {wentWrong.length}/{REFLECTION_MAX}
            </span>
          </div>
          <textarea
            id={`${idPrefix}-wrong`}
            className="so-input tasks-reflection-area"
            placeholder="Blockers, distractions, missed deadlines..."
            rows={3}
            maxLength={REFLECTION_MAX}
            value={wentWrong}
            onChange={(e) => setWentWrong(e.target.value)}
          />
        </div>
        <div className="tasks-reflection-field">
          <div className="tasks-reflection-head">
            <label htmlFor={`${idPrefix}-improve`} className="so-field-label">
              What to improve
            </label>
            <span className="tasks-char-count so-secondary">
              {toImprove.length}/{REFLECTION_MAX}
            </span>
          </div>
          <textarea
            id={`${idPrefix}-improve`}
            className="so-input tasks-reflection-area"
            placeholder="One adjustment for next week..."
            rows={3}
            maxLength={REFLECTION_MAX}
            value={toImprove}
            onChange={(e) => setToImprove(e.target.value)}
          />
        </div>
      </div>
      <div className="tasks-sheet-actions">
        {footerStart}
        <Button type="submit" variant="accent" disabled={!hasContent || !isDirty}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
