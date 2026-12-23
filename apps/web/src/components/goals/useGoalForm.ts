"use client";

import { useState, type FormEvent } from "react";
import { GOAL_DEFAULT_DAYS, type CreateGoalInput, type GoalEntity } from "@super-os/contracts";
import { localDate } from "./goalDates";

const formFor = (goal: GoalEntity | null) => ({
  title: goal?.title ?? "",
  tags: goal?.tags.join(" ") ?? "",
  endDate: goal?.endDate ?? localDate(GOAL_DEFAULT_DAYS - 1),
});

export function useGoalForm({
  goal,
  onSave,
  onClose,
}: {
  goal: GoalEntity | null;
  onSave: (input: CreateGoalInput) => Promise<unknown>;
  onClose: () => void;
}) {
  const [values, setValues] = useState(() => formFor(goal));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (field: keyof typeof values) => (value: string) =>
    setValues((current) => ({ ...current, [field]: value }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const tags = values.tags.split(/[\s,]+/).filter(Boolean);
      await onSave({ ...values, tags, startDate: goal?.startDate ?? localDate() });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the goal");
    } finally {
      setSubmitting(false);
    }
  };

  return { values, set, submitting, error, handleSubmit };
}
