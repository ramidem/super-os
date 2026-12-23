'use client';

import { useState } from 'react';
import type { CreateTaskInput } from '@super-os/contracts';
import { Alert, Button, Sheet } from '@super-os/ui';
import type { BuJoType } from './staticTasks';
import { buildRecurrenceRule } from './repeatRule';
import { INITIAL_TASK_FORM, TaskFormFields, type TaskFormState } from './TaskFormFields';

export interface AddGtdTaskInput extends CreateTaskInput {
  entryType?: BuJoType;
}

export function AddTaskSheet({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (input: AddGtdTaskInput) => Promise<unknown>;
}) {
  const [form, setForm] = useState<TaskFormState>(INITIAL_TASK_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof TaskFormState>(key: K, value: TaskFormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleClose = () => {
    setForm(INITIAL_TASK_FORM);
    setError(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const title = form.title.trim();
    if (!title) return;
    setSubmitting(true);
    setError(null);
    const owner = form.owner.trim() || null;
    const alarms = [
      ...(form.alarmAt ? [{ at: new Date(form.alarmAt).toISOString() }] : []),
      ...(form.earlyReminderMinutes !== '' ? [{ offsetMinutes: form.earlyReminderMinutes }] : []),
    ];
    try {
      await onAdd({
        title,
        note: form.note.trim() || null,
        entryType: form.entryType,
        folder: owner && form.folder === 'Inbox' ? 'Waiting' : form.folder,
        priority: form.priority,
        due: form.due.trim() || null,
        startDate: form.startDate.trim() || null,
        owner,
        alarms,
        url: form.url.trim() || null,
        tags: form.tagsRaw.split(',').map((t) => t.trim()).filter(Boolean),
        flagged: form.flagged,
        recurrenceRule: buildRecurrenceRule(form),
      });
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add task');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Sheet open={open} onClose={handleClose} title="Add task" hideClose>
      <form className="tasks-sheet-form" onSubmit={(e) => void handleSubmit(e)}>
        {error ? <Alert tone="danger" role="alert">{error}</Alert> : null}
        <TaskFormFields form={form} set={set} autoFocusTitle />
        <div className="tasks-sheet-actions">
          <Button type="button" variant="soft" onClick={handleClose}>Cancel</Button>
          <Button type="submit" variant="accent" disabled={submitting || !form.title.trim()}>
            {submitting ? 'Adding…' : 'Add task'}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
