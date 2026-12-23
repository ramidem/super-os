"use client";

import { useEffect } from "react";
import type { TaskEntry, UpdateEntryInput } from "@super-os/contracts";
import { useToast } from "@super-os/ui";
import { toFriendlyApiError } from "../../lib/api/tasks";
import { useTasks } from "./useTasks";

// Module-level so Cmd/Ctrl+Z on the board also reverts an action taken on another page.
let latestUndo: (() => void) | null = null;

const statusOf = (task: TaskEntry): UpdateEntryInput => ({
  status: task.status,
  dropped: task.dropped ?? null,
  completedAt: task.completedAt ?? null,
});

const placeOf = (task: TaskEntry): UpdateEntryInput => ({
  folder: task.folder,
  moved: task.moved ?? 0,
  migratedFrom: task.migratedFrom ?? null,
});

export function useTaskUndo(apiBase: string) {
  const { toast, dismiss } = useToast();
  const { actTask, updateTask, migrateTask } = useTasks(apiBase);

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
    previous: UpdateEntryInput,
  ) =>
    run(async () => {
      await change();
      const undo = () => {
        if (latestUndo === undo) latestUndo = null;
        dismiss(toastId);
        void run(() => updateTask({ id, input: previous }), "undo");
      };
      const toastId = toast({
        title: done,
        duration: 8000,
        action: { label: "Undo", onClick: undo },
      });
      latestUndo = undo;
      // Expires with the toast, so a late Cmd/Ctrl+Z cannot overwrite newer edits.
      setTimeout(() => {
        if (latestUndo === undo) latestUndo = null;
      }, 8000);
    }, action);

  return {
    run,
    done: (task: TaskEntry) => {
      const change = () => actTask({ id: task.id, action: "done" });
      // Completing a repeating task creates the next one, which restoring status cannot remove.
      if (task.recurrenceRule) {
        latestUndo = null;
        return run(change, "mark task done");
      }
      return runWithUndo(task.id, "mark task done", change, "Done", statusOf(task));
    },
    drop: (task: TaskEntry) =>
      runWithUndo(
        task.id,
        "drop task",
        () => actTask({ id: task.id, action: "drop" }),
        "Dropped",
        statusOf(task),
      ),
    migrate: (task: TaskEntry, folder?: string) =>
      runWithUndo(
        task.id,
        "migrate task",
        () => migrateTask({ id: task.id, input: folder ? { folder } : undefined }),
        folder ? `Moved to ${folder}` : "Migrated forward",
        placeOf(task),
      ),
    schedule: (task: TaskEntry, due: string) =>
      runWithUndo(
        task.id,
        "schedule task",
        () => updateTask({ id: task.id, input: { folder: "Scheduled", due } }),
        `Scheduled for ${due}`,
        { folder: task.folder, due: task.due ?? null },
      ),
  };
}

export function useUndoShortcut() {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      if (!mod || event.shiftKey || event.altKey || event.repeat) return;
      if (event.key.toLowerCase() !== "z" || !latestUndo) return;
      const target = event.target as HTMLElement;
      if (target.isContentEditable || target.closest("input, textarea, select, dialog")) return;
      event.preventDefault();
      latestUndo();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
