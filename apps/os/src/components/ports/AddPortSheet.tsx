'use client';

import type React from 'react';
import { Alert, Button, InputField, Sheet } from '@super-os/ui';

export function validateName(value: string): string | undefined {
  return value.trim() ? undefined : 'Name is required.';
}

export function validateUrl(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return 'URL is required.';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return 'URL must start with http:// or https://.';
    }
    return undefined;
  } catch {
    return 'Enter a valid URL (e.g. https://example.com/health).';
  }
}

export function AddPortSheet({
  open,
  title = 'Add service URL',
  submitLabel = 'Save & ping',
  onClose,
  onSubmit,
  name,
  setName,
  url,
  setUrl,
  fieldErrors,
  setFieldErrors,
  formError,
  saving,
  nameRef,
  urlRef,
}: {
  open: boolean;
  title?: string;
  submitLabel?: string;
  onClose: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  name: string;
  setName: (v: string) => void;
  url: string;
  setUrl: (v: string) => void;
  fieldErrors: { name?: string; url?: string };
  setFieldErrors: React.Dispatch<
    React.SetStateAction<{ name?: string; url?: string }>
  >;
  formError: string | null;
  saving: boolean;
  nameRef: React.RefObject<HTMLInputElement | null>;
  urlRef: React.RefObject<HTMLInputElement | null>;
}) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <form className="ports-form" noValidate onSubmit={onSubmit}>
        <InputField
          ref={nameRef as React.RefObject<HTMLInputElement>}
          label="Name"
          placeholder="My API"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (fieldErrors.name) {
              setFieldErrors((prev) => ({ ...prev, name: undefined }));
            }
          }}
          onBlur={() =>
            setFieldErrors((prev) => ({ ...prev, name: validateName(name) }))
          }
          error={fieldErrors.name}
          required
        />
        <InputField
          ref={urlRef as React.RefObject<HTMLInputElement>}
          label="URL"
          type="url"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="https://example.com/health"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            if (fieldErrors.url) {
              setFieldErrors((prev) => ({ ...prev, url: undefined }));
            }
          }}
          onBlur={() =>
            setFieldErrors((prev) => ({ ...prev, url: validateUrl(url) }))
          }
          error={fieldErrors.url}
          hint="Use http:// or https://"
          required
        />
        {formError ? (
          <Alert tone="danger" role="alert">
            {formError}
          </Alert>
        ) : null}
        <div className="ports-row-actions">
          <Button variant="accent" type="submit" disabled={saving}>
            {saving ? 'Saving…' : submitLabel}
          </Button>
          <Button variant="soft" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </Sheet>
  );
}
