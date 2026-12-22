'use client';

import { Button, Card, useToast } from '@super-os/ui';

export function ToastShowcaseCard() {
  const { toast, clear } = useToast();

  return (
      <Card>
        <div className="stack-sm">
          <h2 className="so-section-title" style={{ margin: 0 }}>
            Toasts
          </h2>
          <p className="so-field-hint" style={{ margin: 0 }}>
            Uses native <code>popover=&quot;manual&quot;</code>, pauses auto-dismiss on hover/focus, and keeps danger toasts persistent until dismissed.
          </p>
          <div className="row-wrap">
            <Button
              variant="exercise"
              onClick={() =>
                toast({
                  tone: 'success',
                  title: 'Saved changes',
                  description: 'Your settings were updated.',
                })
              }
            >
              Success
            </Button>
            <Button
              variant="stand"
              onClick={() =>
                toast({
                  tone: 'info',
                  title: 'Sync complete',
                  description: '3 routes checked just now.',
                })
              }
            >
              Info
            </Button>
            <Button
              variant="soft"
              onClick={() =>
                toast({
                  tone: 'warn',
                  title: 'Slow response',
                  description: 'Endpoint took 1,850 ms to respond.',
                })
              }
            >
              Warning
            </Button>
            <Button
              variant="danger"
              onClick={() =>
                toast({
                  tone: 'danger',
                  title: 'Connection failed',
                  description: 'Persistent until you dismiss it.',
                })
              }
            >
              Error (persistent)
            </Button>
            <Button
              variant="accent"
              onClick={() =>
                toast({
                  tone: 'accent',
                  title: 'Note pinned',
                  description: 'Added to your active workspace.',
                })
              }
            >
              Accent
            </Button>
            <Button
              variant="soft"
              onClick={() => {
                toast({ tone: 'info', title: 'Pinging services…' });
                toast({ tone: 'success', title: 'API is online', description: 'HTTP 200 · 18 ms' });
                toast({ tone: 'danger', title: 'Worker unreachable', description: 'Timed out after 5s' });
              }}
            >
              Stack 3
            </Button>
            <Button variant="tint" onClick={clear}>
              Clear all
            </Button>
          </div>
        </div>
      </Card>
  );
}
