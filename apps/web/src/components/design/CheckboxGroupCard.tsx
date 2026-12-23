'use client';

import { useState } from 'react';
import { Button, Card, useToast } from '@super-os/ui';

export function CheckboxGroupCard() {
  const { toast } = useToast();
  const [channels, setChannels] = useState<string[]>([]);
  const [groupError, setGroupError] = useState<string | null>(null);

  function toggleChannel(value: string) {
    setChannels((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value],
    );
    setGroupError(null);
  }

  function handleGroupSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (channels.length === 0) {
      setGroupError('Select at least one notification channel.');
      return;
    }
    setGroupError(null);
    toast({
      tone: 'accent',
      title: 'Preferences saved',
      description: `Enabled: ${channels.join(', ')}.`,
    });
  }

  return (
        <Card>
          <form className="stack-sm" noValidate onSubmit={handleGroupSubmit}>
            <h2 className="so-section-title" style={{ margin: 0 }}>
              Checkbox Group Validation
            </h2>
            <fieldset className="so-fieldset">
              <legend className="so-legend">Alert channels *</legend>
              <label className="so-check-row">
                <input
                  type="checkbox"
                  checked={channels.includes('toast')}
                  onChange={() => toggleChannel('toast')}
                />
                <span>In-app toast</span>
              </label>
              <label className="so-check-row">
                <input
                  type="checkbox"
                  checked={channels.includes('email')}
                  onChange={() => toggleChannel('email')}
                />
                <span>Email digest</span>
              </label>
              <label className="so-check-row">
                <input
                  type="checkbox"
                  checked={channels.includes('webhook')}
                  onChange={() => toggleChannel('webhook')}
                />
                <span>Webhook</span>
              </label>
            </fieldset>
            {groupError ? (
              <span className="so-field-error">
                <span aria-hidden="true">! </span>
                {groupError}
              </span>
            ) : (
              <span className="so-field-hint so-field-msg-empty" aria-hidden="true">
                {'\u00a0'}
              </span>
            )}
            <div className="row-wrap">
              <Button variant="accent" type="submit">
                Save preferences
              </Button>
            </div>
          </form>
        </Card>
  );
}
