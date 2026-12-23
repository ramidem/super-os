"use client";

import { useState } from "react";
import { EmptyState, Sheet, SparklesIcon } from "@super-os/ui";
import { AddTaskSheet } from "./AddTaskSheet";
import { GtdTaskRow } from "./GtdTaskRow";
import type { GtdTask } from "./staticTasks";
import type { useTaskBoardActions } from "./useTaskBoardActions";
import { useUsers } from "./useUsers";

export function ReviewTriageSheet({
  open,
  title,
  tasks,
  apiBase,
  board,
  onClose,
  emptyTitle = "All clear",
  emptyText = "Nothing left to triage in this step.",
}: {
  open: boolean;
  title: string;
  tasks: GtdTask[];
  apiBase: string;
  board: ReturnType<typeof useTaskBoardActions>;
  onClose: () => void;
  emptyTitle?: string;
  emptyText?: string;
}) {
  const { users } = useUsers(apiBase);
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = board.tasks.find((task) => task.id === editingId) ?? null;

  return (
    <>
      <Sheet open={open} onClose={onClose} title={title}>
        {tasks.length === 0 ? (
          <EmptyState
            icon={<SparklesIcon size={22} />}
            title={emptyTitle}
            description={emptyText}
          />
        ) : (
          <div className="tasks-flat-list">
            {tasks.map((task) => (
              <GtdTaskRow
                key={task.id}
                task={task}
                flat
                tapToEdit
                onDone={board.onDone}
                onReopen={board.onReopen}
                onEdit={(target) => setEditingId(target.id)}
              />
            ))}
          </div>
        )}
      </Sheet>
      <AddTaskSheet
        open={Boolean(editing)}
        task={editing}
        apiBase={apiBase}
        users={users}
        childNotes={board.tasks.filter((t) => t.type === "note" && t.parentId === editingId)}
        onClose={() => setEditingId(null)}
        onAdd={board.onAdd}
        onSave={board.onUpdate}
      />
    </>
  );
}
