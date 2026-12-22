'use client';

import type { CreateTaskInput, TaskAction } from '@super-os/contracts';
import { useMutation, useQuery, useQueryClient } from '@super-os/ui';
import {
  actOnTask,
  createTask,
  fetchBriefFocus,
  fetchTasks,
} from '../../lib/api/tasks';

export function useTasks(apiBase: string) {
  const queryClient = useQueryClient();
  const tasksKey = ['tasks', apiBase, 'all'] as const;
  const focusKey = ['brief-focus', apiBase] as const;

  const tasksQuery = useQuery({
    queryKey: tasksKey,
    queryFn: ({ signal }) => fetchTasks(apiBase, 'all', signal),
  });

  const focusQuery = useQuery({
    queryKey: focusKey,
    queryFn: ({ signal }) => fetchBriefFocus(apiBase, signal),
  });

  const invalidate = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: tasksKey }),
      queryClient.invalidateQueries({ queryKey: focusKey }),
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

  const error = tasksQuery.error
    ? tasksQuery.error instanceof Error
      ? tasksQuery.error.message
      : 'Unable to reach API'
    : null;

  return {
    tasks: tasksQuery.data ?? [],
    focusItems: focusQuery.data ?? [],
    loading: tasksQuery.isLoading,
    error,
    addTask: addMutation.mutateAsync,
    actTask: actionMutation.mutateAsync,
  };
}
