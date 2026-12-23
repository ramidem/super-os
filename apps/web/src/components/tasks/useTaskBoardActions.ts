"use client";

import { useEffect } from "react";
import type { TaskEntry, UpdateEntryInput } from "@super-os/contracts";
import { useToast } from "@super-os/ui";
import { toFriendlyApiError } from "../../lib/api/tasks";
import type { AddGtdTaskInput } from "./AddTaskSheet";
import type { GtdTask } from "./staticTasks";
import { useTasks } from "./useTasks";
import { useTaskUndo } from "./useTaskUndo";

export function useTaskBoardActions(apiBase: string) {
  const { toast } = useToast();
  const { tasks: rawTasks, loading, error, addTask, actTask, updateTask } = useTasks(apiBase);
  const tasks = rawTasks as GtdTask[];

  useEffect(() => {
    if (!error) return;
    toast({
      tone: "danger",
      title: "Unable to load tasks",
      description: toFriendlyApiError(new Error(error), "load tasks"),
    });
  }, [error, toast]);

  const { run, ...undoable } = useTaskUndo(apiBase);
  const withTask = (id: string, fn: (task: TaskEntry) => unknown) => {
    const task = tasks.find((t) => t.id === id);
    if (task?.type === "task") void fn(task);
  };

  return {
    tasks,
    loading,
    onAdd: async (input: AddGtdTaskInput) => {
      const created = await addTask({ ...input, folder: input.folder ?? "Inbox" });
      toast({ tone: "success", title: `Added to ${created.folder}`, description: created.title });
    },
    onDone: (id: string) => withTask(id, undoable.done),
    onReopen: (id: string) => run(() => actTask({ id, action: "reopen" }), "reopen task"),
    onUpdate: (id: string, input: UpdateEntryInput) =>
      run(() => updateTask({ id, input }), "update task"),
    onDrop: (id: string) => withTask(id, undoable.drop),
    onMigrate: (id: string) => withTask(id, (task) => undoable.migrate(task)),
    onSchedule: (id: string, due: string) => withTask(id, (task) => undoable.schedule(task, due)),
  };
}
