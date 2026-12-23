'use client';

import { useEffect, useState } from 'react';
import type { CreateTaskInput, UpdateTaskInput } from '@super-os/contracts';
import { Alert, Button, Sheet } from '@super-os/ui';
import type { BuJoType, GtdTask } from './staticTasks';
import { buildRecurrenceRule } from './repeatRule';
import { INITIAL_TASK_FORM, TaskFormFields, type TaskFormState } from './TaskFormFields';

export interface AddGtdTaskInput extends CreateTaskInput {
  entryType?: BuJoType;
}

function toLocalDateTimeInput(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function taskToFormState(task: GtdTask): TaskFormState {
  const atAlarm = task.alarms?.find((a) => 'at' in a && a.at);
  const offsetAlarm = task.alarms?.find((a) => 'offsetMinutes' in a && a.offsetMinutes !== undefined);
  const rule = task.recurrenceRule;
  return {
    ...INITIAL_TASK_FORM,
    title: task.title,
    note: task.note ?? task.notes ?? '',
    url: task.url ?? '',
    entryType: task.entryType ?? 'task',
    folder: task.folder ?? 'Inbox',
    priority: task.priority ?? 'P2',
    due: task.due ?? '',
    startDate: task.startDate ?? '',
    alarmAt: toLocalDateTimeInput(atAlarm && 'at' in atAlarm ? atAlarm.at : null),
    earlyReminderMinutes:
      offsetAlarm &&
      'offsetMinutes' in offsetAlarm &&
      typeof offsetAlarm.offsetMinutes === 'number'
        ? offsetAlarm.offsetMinutes
        : '',
    repeatPreset: rule ? 'custom' : '',
    repeatFrequency: rule?.frequency ?? 'weekly',
    repeatInterval: rule?.interval ?? 1,
    repeatDaysOfWeek: rule?.daysOfWeek ?? [],
    repeatDaysOfMonth: rule?.daysOfMonth ?? [],
    repeatEndDate: rule?.endDate ?? '',
    tagsRaw: (task.tags ?? []).join(', '),
    owner: task.owner ?? '',
    flagged: Boolean(task.flagged),
  };
}

export function AddTaskSheet({
  open,
  task = null,
  onClose,
  onAdd,
  onSave,
}: {
  open: boolean;
  task?: GtdTask | null;
  onClose: () => void;
  onAdd: (input: AddGtdTaskInput) => Promise<unknown>;
  onSave?: (id: string, input: UpdateTaskInput) => Promise<unknown>;
}) {
  const isEdit = Boolean(task);
  const [form, setForm] = useState<TaskFormState>(INITIAL_TASK_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setForm(task ? taskToFormState(task) : INITIAL_TASK_FORM);
    setError(null);
  }, [open, task]);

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
    const payload = {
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
    };
    try {
      if (task && onSave) {
        await onSave(task.id, payload);
      } else {
        await onAdd(payload);
      }
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : isEdit ? 'Could not save task' : 'Could not add task');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Sheet open={open} onClose={handleClose} title={isEdit ? 'Edit task' : 'Add task'} hideClose>
      <form className="tasks-sheet-form" onSubmit={(e) => void handleSubmit(e)}>
        {error ? <Alert tone="danger" role="alert">{error}</Alert> : null}
        <TaskFormFields form={form} set={set} autoFocusTitle />
        <div className="tasks-sheet-actions">
          <Button type="button" variant="soft" onClick={handleClose}>Cancel</Button>
          <Button type="submit" variant="accent" disabled={submitting || !form.title.trim()}>
            {submitting ? (isEdit ? 'Saving…' : 'Adding…') : isEdit ? 'Save changes' : 'Add task'}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
