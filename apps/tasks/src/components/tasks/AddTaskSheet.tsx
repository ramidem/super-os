'use client';

import { useState } from 'react';
import type {
  CreateTaskInput,
  TaskPriority,
  TaskRecurrenceFrequency,
} from '@super-os/contracts';
import {
  Alert,
  Button,
  Disclosure,
  InputField,
  SelectField,
  Sheet,
} from '@super-os/ui';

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
  onAdd: (input: CreateTaskInput) => Promise<unknown>;
}) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('P2');
  const [due, setDue] = useState('');
  const [startDate, setStartDate] = useState('');
  const [url, setUrl] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');
  const [repeat, setRepeat] = useState<'' | TaskRecurrenceFrequency>('');
  const [flagged, setFlagged] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    setTitle('');
    setPriority('P2');
    setDue('');
    setStartDate('');
    setUrl('');
    setTagsRaw('');
    setRepeat('');
    setFlagged(false);
    setError(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    setSubmitting(true);
    setError(null);
    const tags = tagsRaw.split(',').map((t) => t.trim()).filter(Boolean);
    try {
      await onAdd({
        title: trimmed,
        priority,
        due: due.trim() || null,
        startDate: startDate.trim() || null,
        url: url.trim() || null,
        tags,
        flagged,
        recurrenceRule: repeat ? { frequency: repeat } : null,
      });
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add task');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Sheet open={open} onClose={handleClose} title="Add task">
      <form className="tasks-sheet-form" onSubmit={(e) => void handleSubmit(e)}>
        {error ? <Alert tone="danger" role="alert">{error}</Alert> : null}
        <InputField
          label="Title"
          type="text"
          placeholder="What needs to get done?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          autoFocus
        />
        <div className="tasks-sheet-row">
          <SelectField
            label="Priority"
            options={PRIORITY_OPTIONS}
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
          />
          <InputField
            label="Due date"
            type="date"
            value={due}
            onChange={(e) => setDue(e.target.value)}
          />
        </div>
        <Disclosure title="More options">
          <div className="tasks-sheet-form" style={{ paddingTop: '0.5rem' }}>
            <div className="tasks-sheet-row">
              <InputField
                label="Start date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <SelectField
                label="Repeat"
                options={REPEAT_OPTIONS}
                value={repeat}
                onChange={(e) => setRepeat(e.target.value as '' | TaskRecurrenceFrequency)}
              />
            </div>
            <div className="tasks-sheet-row">
              <InputField
                label="URL"
                type="url"
                placeholder="https://..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
              <InputField
                label="Tags"
                type="text"
                placeholder="work, urgent"
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
              />
            </div>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.88rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={flagged} onChange={(e) => setFlagged(e.target.checked)} />
              <span>Flagged</span>
            </label>
          </div>
        </Disclosure>
        <div className="tasks-sheet-actions">
          <Button type="button" variant="soft" onClick={handleClose}>Cancel</Button>
          <Button type="submit" variant="accent" disabled={submitting || !title.trim()}>
            {submitting ? 'Adding…' : 'Add task'}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
