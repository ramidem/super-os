"use client";

import { useEffect } from "react";
import type { UpdateEntryInput } from "@super-os/contracts";
import { useToast } from "@super-os/ui";
import { toFriendlyApiError } from "../../lib/api/tasks";
import type { AddGtdTaskInput } from "./AddTaskSheet";
import type { GtdTask } from "./staticTasks";
import { toLocalIsoDate } from "./taskFilters";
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

  return {
    tasks,
    loading,
    onAdd: async (input: AddGtdTaskInput) => {
      const created = await addTask({ ...input, folder: input.folder ?? "Inbox" });
      toast({ tone: "success", title: `Added to ${created.folder}`, description: created.title });
    },
    onDone: (id: string) => run(() => actTask({ id, action: "done" }), "mark task done"),
    onDrop: (id: string) => run(() => actTask({ id, action: "drop" }), "drop task"),
    onReopen: (id: string) => run(() => actTask({ id, action: "reopen" }), "reopen task"),
    onAddNote: async (parentId: string, text: string, folder?: string) => {
      await addTask({ type: "note", title: text, parentId, folder: folder ?? "Inbox" });
      toast({ tone: "success", title: "Note added" });
    },
    onUpdate: (id: string, input: UpdateEntryInput) =>
      run(() => updateTask({ id, input }), "update task"),
    onMigrate: (id: string) =>
      run(async () => {
        await migrateTask({ id });
        toast({ title: "Migrated forward" });
      }, "migrate task"),
    onSchedule: (id: string) => {
      const todayIso = toLocalIsoDate(new Date());
      const target = tasks.find((t) => t.id === id);
      const due = target?.type === "task" ? target.due : undefined;
      return run(async () => {
        await updateTask({ id, input: { folder: "Scheduled", due: due ?? todayIso } });
        toast({ title: "Moved to Scheduled" });
      }, "schedule task");
    },
  };
}
