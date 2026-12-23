'use client';

import { useState, type FormEvent } from 'react';
import { Button, PlusIcon } from '@super-os/ui';

export function QuickCaptureBar({
  onCapture,
}: {
  onCapture: (raw: string) => void;
}) {
  const [value, setValue] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    onCapture(trimmed);
    setValue('');
  };

  return (
    <form className="tasks-capture" onSubmit={handleSubmit}>
      <input
        type="text"
        className="so-input tasks-capture-input"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="+ capture to inbox (#tag @owner !due, prefix o event or - note)"
        aria-label="Capture to inbox"
      />
      <Button type="submit" variant="accent" aria-label="Add to inbox" title="Add to inbox">
        <PlusIcon size={16} />
      </Button>
    </form>
  );
}
