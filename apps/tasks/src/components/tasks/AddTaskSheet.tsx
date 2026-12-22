'use client';

import { useState } from 'react';
import type { CreateTaskInput, TaskPriority } from '@super-os/contracts';
import {
  Alert,
  Button,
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
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setTitle('');
    setPriority('P2');
    setDue('');
    setError(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    setSubmitting(true);
    setError(null);
    try {
      await onAdd({
        title: trimmed,
        priority,
        due: due.trim() || null,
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
        {error ? (
          <Alert tone="danger" role="alert">
            {error}
          </Alert>
        ) : null}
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
        <div className="tasks-sheet-actions">
          <Button type="button" variant="soft" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="accent"
            disabled={submitting || !title.trim()}
          >
            {submitting ? 'Adding…' : 'Add task'}
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
