'use client';

import { useState } from 'react';
import type { CreateTaskInput, TaskPriority, TaskRecurrenceFrequency } from '@super-os/contracts';
import { Alert, Button, Disclosure, InputField, SelectField, Sheet } from '@super-os/ui';
import type { BuJoType } from './staticTasks';

export interface AddGtdTaskInput extends CreateTaskInput {
  entryType?: BuJoType;
}

const INITIAL_FORM = {
  title: '',
  entryType: 'task' as BuJoType,
  folder: 'Inbox',
  priority: 'P2' as TaskPriority,
  due: '',
  owner: '',
  alarmAt: '',
  startDate: '',
  url: '',
  tagsRaw: '',
  repeat: '' as '' | TaskRecurrenceFrequency,
  flagged: false,
};

const TYPE_OPTIONS = [
  { value: 'task', label: 'Task' },
  { value: 'event', label: 'Event' },
  { value: 'note', label: 'Note' },
];
const LIST_OPTIONS = ['Inbox', 'Next', 'Waiting', 'Scheduled', 'Projects', 'Someday'].map((v) => ({
  value: v,
  label: v,
}));
const PRIORITY_OPTIONS = [
  { value: 'P0', label: 'P0 — Critical' },
  { value: 'P1', label: 'P1 — High' },
  { value: 'P2', label: 'P2 — Normal' },
  { value: 'P3', label: 'P3 — Low' },
  { value: 'P4', label: 'P4 — Backlog' },
];
const REPEAT_OPTIONS = [
  { value: '', label: 'None' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
];

export function AddTaskSheet({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (input: AddGtdTaskInput) => Promise<unknown>;
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof typeof INITIAL_FORM>(key: K, value: (typeof INITIAL_FORM)[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleClose = () => {
    setForm(INITIAL_FORM);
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
    try {
      await onAdd({
        title,
        entryType: form.entryType,
        folder: owner && form.folder === 'Inbox' ? 'Waiting' : form.folder,
        priority: form.priority,
        due: form.due.trim() || null,
        startDate: form.startDate.trim() || null,
        owner,
        alarms: form.alarmAt ? [{ at: new Date(form.alarmAt).toISOString() }] : [],
        url: form.url.trim() || null,
        tags: form.tagsRaw.split(',').map((t) => t.trim()).filter(Boolean),
        flagged: form.flagged,
        recurrenceRule: form.repeat ? { frequency: form.repeat } : null,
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
        <InputField
          label="Title"
          type="text"
          placeholder="What needs to get done?"
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          required
          autoFocus
        />
        <div className="tasks-sheet-row">
          <SelectField label="Type" options={TYPE_OPTIONS} value={form.entryType} onChange={(e) => set('entryType', e.target.value as BuJoType)} />
          <SelectField label="List" options={LIST_OPTIONS} value={form.folder} onChange={(e) => set('folder', e.target.value)} />
        </div>
        <div className="tasks-sheet-row">
          <InputField label="Due date" type="date" value={form.due} onChange={(e) => set('due', e.target.value)} />
          <SelectField label="Priority" options={PRIORITY_OPTIONS} value={form.priority} onChange={(e) => set('priority', e.target.value as TaskPriority)} />
        </div>
        <Disclosure title="More options">
          <div className="tasks-sheet-form" style={{ paddingTop: '0.5rem' }}>
            <div className="tasks-sheet-row">
              <InputField label="Owner" type="text" placeholder="@person" value={form.owner} onChange={(e) => set('owner', e.target.value)} />
              <InputField label="Reminder" type="datetime-local" value={form.alarmAt} onChange={(e) => set('alarmAt', e.target.value)} />
            </div>
            <div className="tasks-sheet-row">
              <InputField label="Start date" type="date" value={form.startDate} onChange={(e) => set('startDate', e.target.value)} />
              <SelectField label="Repeat" options={REPEAT_OPTIONS} value={form.repeat} onChange={(e) => set('repeat', e.target.value as '' | TaskRecurrenceFrequency)} />
            </div>
            <div className="tasks-sheet-row">
              <InputField label="URL" type="url" placeholder="https://..." value={form.url} onChange={(e) => set('url', e.target.value)} />
              <InputField label="Tags" type="text" placeholder="code, calls" value={form.tagsRaw} onChange={(e) => set('tagsRaw', e.target.value)} />
            </div>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.88rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={form.flagged} onChange={(e) => set('flagged', e.target.checked)} />
              <span>Flagged</span>
            </label>
          </div>
        </Disclosure>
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
