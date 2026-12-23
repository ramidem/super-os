"use client";

import { useState } from "react";
import type { CreateGoalInput, GoalReport } from "@super-os/contracts";
import { useSettings } from "../settings/SettingsProvider";
import { useRememberPage } from "../tasks/useTabNavigation";
import { localDate } from "./goalDates";
import { isActive } from "./goalsCardView";
import { useGoals } from "./useGoals";

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ??
  process.env.NEXT_PUBLIC_API_LOCAL_URL ??
  ""
).replace(/\/$/, "");

export function useGoalsView() {
  useRememberPage("/goals");
  const { apiBaseUrl } = useSettings();
  const apiBase = (apiBaseUrl.trim() || DEFAULT_API_BASE).replace(/\/$/, "");
  const { goals, loading, error, createGoal, updateGoal, deleteGoal } = useGoals(apiBase);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [editing, setEditing] = useState<GoalReport | null>(null);
  const activeCount = goals.filter((goal) => goal.endDate >= localDate()).length;

  const openSheet = (goal: GoalReport | null = null) => {
    setEditing(goal);
    setFormKey((key) => key + 1);
    setSheetOpen(true);
  };

  const saveGoal = (input: CreateGoalInput) =>
    editing ? updateGoal({ id: editing.id, input }) : createGoal(input);

  const handleDelete = (id: string, title: string) => {
    if (window.confirm(`Delete the goal "${title}"? Your tasks stay.`)) void deleteGoal(id);
  };

  return {
    apiBase,
    goals,
    loading,
    error,
    saveGoal,
    handleDelete,
    editing,
    formKey,
    sheetOpen,
    openSheet,
    closeSheet: () => setSheetOpen(false),
    activeCount,
    runningCount: goals.filter((goal) => isActive(goal, localDate())).length,
  };
}
