"use client";

import type { CreateGoalInput } from "@super-os/contracts";
import { useMutation, useQuery, useQueryClient } from "@super-os/ui";
import { createGoal, deleteGoal, fetchGoals, updateGoal } from "../../lib/api/goals";
import { localDate } from "./goalDates";

export function useGoals(apiBase: string, asOf = localDate()) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["goals", apiBase, asOf],
    queryFn: ({ signal }) => fetchGoals(apiBase, asOf, signal),
    staleTime: 0,
  });
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["goals", apiBase] });

  const create = useMutation({
    mutationFn: (input: CreateGoalInput) => createGoal(apiBase, input),
    onSuccess: invalidate,
  });
  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: CreateGoalInput }) =>
      updateGoal(apiBase, id, input),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: (id: string) => deleteGoal(apiBase, id),
    onSuccess: invalidate,
  });

  return {
    goals: query.data ?? [],
    loading: query.isLoading,
    error: query.error,
    createGoal: create.mutateAsync,
    updateGoal: update.mutateAsync,
    deleteGoal: remove.mutateAsync,
  };
}
