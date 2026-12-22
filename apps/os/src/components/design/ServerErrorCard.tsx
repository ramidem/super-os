'use client';

import { useState } from 'react';
import { Alert, Button, Card, InputField, useToast } from '@super-os/ui';

export function ServerErrorCard() {
  const { toast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  function triggerServerError() {
    setServerError('API returned 422: Service name is already registered.');
    toast({
      tone: 'danger',
      title: 'Save failed',
      description: 'API returned 422. Check the form banner.',
    });
  }

  return (
        <Card>
          <div className="stack-sm">
            <h2 className="so-section-title" style={{ margin: 0 }}>
              Server Error Pattern
            </h2>
            <p className="so-field-hint" style={{ margin: 0 }}>
              Pair an inline banner with a persistent error toast for failed API mutations.
            </p>
            <div className="so-alert-slot">
              {serverError ? (
                <Alert tone="danger" role="alert" title="Could not save service">
                  {serverError}
                </Alert>
              ) : null}
            </div>
            <InputField
              label="Service name"
              value="Primary API"
              readOnly
              error={serverError ? 'Already exists in this workspace.' : undefined}
            />
            <div className="row-wrap">
              <Button variant="danger" onClick={triggerServerError}>
                Simulate 422 error
              </Button>
              <Button variant="soft" onClick={() => setServerError(null)}>
                Clear error
              </Button>
            </div>
          </div>
        </Card>
  );
}
