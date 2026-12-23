"use client";

import type {
  CreateEntryInput,
  EntryAction,
  MigrateEntryInput,
  UpdateEntryInput,
} from "@super-os/contracts";
import { useMutation, useQuery, useQueryClient } from "@super-os/ui";
import {
  actOnEntry,
  createEntry,
  fetchEntries,
  migrateEntry,
  updateEntry,
} from "../../lib/api/tasks";

export function useTasks(apiBase: string) {
  const queryClient = useQueryClient();
  const entriesKey = ["entries", apiBase, "all"] as const;

  const entriesQuery = useQuery({
    queryKey: entriesKey,
    queryFn: ({ signal }) => fetchEntries(apiBase, "all", signal),
  });

  // Goal scores are computed from tasks, so they go stale with them.
  const invalidate = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: entriesKey }),
      queryClient.invalidateQueries({ queryKey: ["goals", apiBase] }),
    ]);

  const addMutation = useMutation({
    mutationFn: (input: CreateEntryInput) => createEntry(apiBase, input),
    onSuccess: invalidate,
  });

  const actionMutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: EntryAction }) =>
      actOnEntry(apiBase, id, action),
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateEntryInput }) =>
      updateEntry(apiBase, id, input),
    onSuccess: invalidate,
  });

  const migrateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input?: MigrateEntryInput }) =>
      migrateEntry(apiBase, id, input),
    onSuccess: invalidate,
  });

  const error = entriesQuery.error
    ? entriesQuery.error instanceof Error
      ? entriesQuery.error.message
      : "Unable to reach API"
    : null;

  return {
    tasks: entriesQuery.data ?? [],
    brief: null,
    focusItems: [] as string[],
    loading: entriesQuery.isLoading,
    error,
    addTask: addMutation.mutateAsync,
    actTask: actionMutation.mutateAsync,
    updateTask: updateMutation.mutateAsync,
    migrateTask: migrateMutation.mutateAsync,
  };
}
