"use client";

import type { CreateEntryInput, UpdateEntryInput, UserEntity } from "@super-os/contracts";
import { Alert, Button, Disclosure, Sheet } from "@super-os/ui";
import { EntryAttachments } from "./EntryAttachments";
import type { GtdTask } from "./staticTasks";
import { TaskFormFields } from "./TaskFormFields";
import { TaskNotesThread } from "./TaskNotesThread";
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
  onAddNote,
}: {
  open: boolean;
  task?: GtdTask | null;
  apiBase?: string;
  users?: UserEntity[];
  childNotes?: GtdTask[];
  onClose: () => void;
  onAdd: (input: AddGtdTaskInput) => Promise<unknown>;
  onSave?: (id: string, input: UpdateEntryInput) => Promise<unknown>;
  onAddNote?: (parentId: string, text: string, folder?: string) => Promise<void>;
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
        {task ? (
          <Disclosure title="Metadata & notes">
            <div className="tasks-details-body so-secondary">
              {task.createdAt ? (
                <p>
                  <strong>Created:</strong> {task.createdAt.slice(0, 10)}
                </p>
              ) : null}
              {task.updatedAt ? (
                <p>
                  <strong>Updated:</strong> {task.updatedAt.slice(0, 10)}
                </p>
              ) : null}
              {task.source ? (
                <p>
                  <strong>Source:</strong>{" "}
                  {/^https?:\/\//i.test(task.source) ? (
                    <a
                      href={task.source}
                      target="_blank"
                      rel="noreferrer"
                      className="tasks-gtd-link"
                    >
                      {task.source}
                    </a>
                  ) : (
                    task.source
                  )}
                </p>
              ) : null}
              {task.type === "task" && task.migratedFrom ? (
                <p>
                  <strong>Migrated from:</strong> {task.migratedFrom}
                </p>
              ) : null}
              {task.type === "task" && task.moved ? (
                <p>
                  <strong>Moved:</strong> ×{task.moved}
                </p>
              ) : null}
              <TaskNotesThread
                parentId={task.id}
                notes={childNotes}
                onAddNote={
                  onAddNote ? (parentId, text) => onAddNote(parentId, text, task.folder) : undefined
                }
              />
              {apiBase ? <EntryAttachments apiBase={apiBase} entryId={task.id} /> : null}
            </div>
          </Disclosure>
        ) : null}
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
