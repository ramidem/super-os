"use client";

import { useEffect } from "react";
import type { UpdateEntryInput } from "@super-os/contracts";
import { useToast } from "@super-os/ui";
import { toFriendlyApiError } from "../../lib/api/tasks";
import type { AddGtdTaskInput } from "./AddTaskSheet";
import type { GtdTask } from "./staticTasks";
import { useTasks } from "./useTasks";

export function useTaskBoardActions(apiBase: string) {
  const { toast } = useToast();
  const {
    tasks: rawTasks,
    loading,
    error,
    addTask,
    actTask,
    updateTask,
    migrateTask,
  } = useTasks(apiBase);
  const tasks = rawTasks as GtdTask[];

  useEffect(() => {
    if (!error) return;
    toast({
      tone: "danger",
      title: "Unable to load tasks",
      description: toFriendlyApiError(new Error(error), "load tasks"),
    });
  }, [error, toast]);

  const run = async (fn: () => Promise<unknown>, action: string) => {
    try {
      await fn();
    } catch (err) {
      toast({
        tone: "danger",
        title: `Could not ${action}`,
        description: toFriendlyApiError(err, action),
      });
    }
  };

  const runWithUndo = (
    id: string,
    action: string,
    change: () => Promise<unknown>,
    done: string,
    previous: (task: Extract<GtdTask, { type: "task" }>) => UpdateEntryInput,
  ) => {
    const task = tasks.find((t) => t.id === id);
    if (task?.type !== "task") return;
    const input = previous(task);
    return run(async () => {
      await change();
      const undo = () => run(() => updateTask({ id, input }), "undo");
      toast({ title: done, duration: 8000, action: { label: "Undo", onClick: undo } });
    }, action);
  };

  return {
    tasks,
    loading,
    onAdd: async (input: AddGtdTaskInput) => {
      const created = await addTask({ ...input, folder: input.folder ?? "Inbox" });
      toast({ tone: "success", title: `Added to ${created.folder}`, description: created.title });
    },
    onDone: (id: string) => run(() => actTask({ id, action: "done" }), "mark task done"),
    onReopen: (id: string) => run(() => actTask({ id, action: "reopen" }), "reopen task"),
    onAddNote: async (parentId: string, text: string, folder?: string) => {
      await addTask({ type: "note", title: text, parentId, folder: folder ?? "Inbox" });
      toast({ tone: "success", title: "Note added" });
    },
    onUpdate: (id: string, input: UpdateEntryInput) =>
      run(() => updateTask({ id, input }), "update task"),
    onDrop: (id: string) =>
      runWithUndo(
        id,
        "drop task",
        () => actTask({ id, action: "drop" }),
        "Dropped",
        (task) => ({
          status: task.status,
          dropped: task.dropped ?? null,
          completedAt: task.completedAt ?? null,
        }),
      ),
    onMigrate: (id: string) =>
      runWithUndo(
        id,
        "migrate task",
        () => migrateTask({ id }),
        "Migrated forward",
        (task) => ({
          folder: task.folder,
          moved: task.moved ?? 0,
          migratedFrom: task.migratedFrom ?? null,
        }),
      ),
    onSchedule: (id: string, due: string) =>
      runWithUndo(
        id,
        "schedule task",
        () => updateTask({ id, input: { folder: "Scheduled", due } }),
        `Scheduled for ${due}`,
        (task) => ({ folder: task.folder, due: task.due ?? null }),
      ),
  };
}
