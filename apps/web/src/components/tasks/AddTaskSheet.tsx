"use client";

import type { CreateEntryInput, UpdateEntryInput, UserEntity } from "@super-os/contracts";
import { Alert, Button, Sheet } from "@super-os/ui";
import { EntryAttachments } from "./EntryAttachments";
import type { GtdTask } from "./staticTasks";
import { TaskFormFields } from "./TaskFormFields";
import { TaskMetadataSection } from "./TaskMetadataSection";
import { useAddTaskSheet } from "./useAddTaskSheet";

export type AddGtdTaskInput = CreateEntryInput;

export function AddTaskSheet({
  open,
  task = null,
  apiBase,
  users = [],
  childNotes = [],
  onClose,
  onAdd,
  onSave,
}: {
  open: boolean;
  task?: GtdTask | null;
  apiBase?: string;
  users?: UserEntity[];
  childNotes?: GtdTask[];
  onClose: () => void;
  onAdd: (input: AddGtdTaskInput) => Promise<unknown>;
  onSave?: (id: string, input: UpdateEntryInput) => Promise<unknown>;
}) {
  const { isEdit, form, set, submitting, error, handleClose, handleSubmit } = useAddTaskSheet({
    open,
    task,
    onClose,
    onAdd,
    onSave,
  });

  return (
    <Sheet open={open} onClose={handleClose} title={isEdit ? "Edit task" : "Add task"} hideClose>
      <form className="tasks-sheet-form" onSubmit={(e) => void handleSubmit(e)}>
        {error ? (
          <Alert tone="danger" role="alert">
            {error}
          </Alert>
        ) : null}
        <TaskFormFields form={form} set={set} users={users} autoFocusTitle />
        {task && apiBase ? <EntryAttachments apiBase={apiBase} entryId={task.id} /> : null}
        {task ? <TaskMetadataSection task={task} notes={childNotes} /> : null}
        <div className="tasks-sheet-actions">
          <Button type="button" variant="soft" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" variant="accent" disabled={submitting || !form.title.trim()}>
            {submitting ? (isEdit ? "Saving…" : "Adding…") : isEdit ? "Save changes" : "Add task"}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
