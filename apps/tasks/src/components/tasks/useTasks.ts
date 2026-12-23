'use client';

import type {
  CreateTaskInput,
  MigrateTaskInput,
  TaskAction,
  UpdateTaskInput,
} from '@super-os/contracts';
import { useMutation, useQuery, useQueryClient } from '@super-os/ui';
import {
  actOnTask,
  createTask,
  fetchBrief,
  fetchTasks,
  migrateTask,
  updateTask,
} from '../../lib/api/tasks';

export function useTasks(apiBase: string) {
  const queryClient = useQueryClient();
  const tasksKey = ['tasks', apiBase, 'all'] as const;
  const briefKey = ['brief', apiBase] as const;

  const tasksQuery = useQuery({
    queryKey: tasksKey,
    queryFn: ({ signal }) => fetchTasks(apiBase, 'all', signal),
  });

  const briefQuery = useQuery({
    queryKey: briefKey,
    queryFn: ({ signal }) => fetchBrief(apiBase, signal),
  });

  const invalidate = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: tasksKey }),
      queryClient.invalidateQueries({ queryKey: briefKey }),
    ]);

  const addMutation = useMutation({
    mutationFn: (input: CreateTaskInput) => createTask(apiBase, input),
    onSuccess: invalidate,
  });

  const actionMutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: TaskAction }) =>
      actOnTask(apiBase, id, action),
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTaskInput }) =>
      updateTask(apiBase, id, input),
    onSuccess: invalidate,
  });

  const migrateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input?: MigrateTaskInput }) =>
      migrateTask(apiBase, id, input),
    onSuccess: invalidate,
  });

  const error = tasksQuery.error
    ? tasksQuery.error instanceof Error
      ? tasksQuery.error.message
      : 'Unable to reach API'
    : null;

  const brief = briefQuery.data ?? null;

  return {
    tasks: tasksQuery.data ?? [],
    brief,
    focusItems: Array.isArray(brief?.focus) ? brief.focus : [],
    loading: tasksQuery.isLoading,
    error,
    addTask: addMutation.mutateAsync,
    actTask: actionMutation.mutateAsync,
    updateTask: updateMutation.mutateAsync,
    migrateTask: migrateMutation.mutateAsync,
  };
}
