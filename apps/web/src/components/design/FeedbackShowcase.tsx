'use client';

import { useRef, useState } from 'react';
import {
  Button,
  Card,
  InputField,
  SelectField,
  TextAreaField,
  useToast,
} from '@super-os/ui';
import { CheckboxGroupCard } from './CheckboxGroupCard';
import { ServerErrorCard } from './ServerErrorCard';
import { ToastShowcaseCard } from './ToastShowcaseCard';

type ProfileErrors = {
  name?: string;
  email?: string;
  url?: string;
};

type NotesErrors = {
  category?: string;
  notes?: string;
};

export function FeedbackShowcase() {
  const { toast } = useToast();

  // Form 1: Account & URL
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [url, setUrl] = useState('');
  const [profileErrors, setProfileErrors] = useState<ProfileErrors>({});
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const urlRef = useRef<HTMLInputElement>(null);

  // Form 2: Select & Textarea
  const [category, setCategory] = useState('');
  const [notes, setNotes] = useState('');
  const [notesErrors, setNotesErrors] = useState<NotesErrors>({});
  const categoryRef = useRef<HTMLSelectElement>(null);
  const notesRef = useRef<HTMLTextAreaElement>(null);



  function validateName(value: string) {
    return value.trim().length < 2 ? 'Enter at least 2 characters.' : undefined;
  }

  function validateEmail(value: string) {
    const v = value.trim();
    if (!v) return 'Email is required.';
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
      ? undefined
      : 'Enter a valid email address.';
  }

  function validateUrl(value: string) {
    const v = value.trim();
    if (!v) return 'Service URL is required.';
    try {
      const parsed = new URL(v);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return 'Use http:// or https://.';
      }
      return undefined;
    } catch {
      return 'Enter a valid URL (e.g. https://example.com).';
    }
  }

  function handleProfileSubmit(event: React.FormEvent) {
    event.preventDefault();
    const next: ProfileErrors = {
      name: validateName(name),
      email: validateEmail(email),
      url: validateUrl(url),
    };
    setProfileErrors(next);

    if (next.name) {
      nameRef.current?.focus();
      return;
    }
    if (next.email) {
      emailRef.current?.focus();
      return;
    }
    if (next.url) {
      urlRef.current?.focus();
      return;
    }

    toast({
      tone: 'success',
      title: 'Profile validated',
      description: 'All fields passed client checks.',
    });
  }

  function handleNotesSubmit(event: React.FormEvent) {
    event.preventDefault();
    const next: NotesErrors = {
      category: category ? undefined : 'Choose a category.',
      notes:
        notes.trim().length < 10
          ? 'Add at least 10 characters of context.'
          : undefined,
    };
    setNotesErrors(next);

    if (next.category) {
      categoryRef.current?.focus();
      return;
    }
    if (next.notes) {
      notesRef.current?.focus();
      return;
    }

    toast({
      tone: 'info',
      title: 'Note submitted',
      description: `Saved under ${category}.`,
    });
  }





  return (
    <div className="design-grid">
      <ToastShowcaseCard />

      <div className="design-grid-2">
        <Card>
          <form className="stack-sm" noValidate onSubmit={handleProfileSubmit}>
            <h2 className="so-section-title" style={{ margin: 0 }}>
              Text, Email &amp; URL Form
            </h2>
            <p className="so-field-hint" style={{ margin: 0 }}>
              Validates on blur and submit, clears on input, and moves focus to the first invalid field.
            </p>
            <InputField
              ref={nameRef as React.RefObject<HTMLInputElement>}
              label="Display name"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (profileErrors.name) {
                  setProfileErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              onBlur={() =>
                setProfileErrors((prev) => ({ ...prev, name: validateName(name) }))
              }
              error={profileErrors.name}
              placeholder="Ada Lovelace"
            />
            <InputField
              ref={emailRef as React.RefObject<HTMLInputElement>}
              label="Email"
              type="email"
              required
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (profileErrors.email) {
                  setProfileErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              onBlur={() =>
                setProfileErrors((prev) => ({ ...prev, email: validateEmail(email) }))
              }
              error={profileErrors.email}
              placeholder={`person${String.fromCharCode(64)}example.com`}
            />
            <InputField
              ref={urlRef as React.RefObject<HTMLInputElement>}
              label="Health URL"
              type="url"
              required
              autoCapitalize="none"
              spellCheck={false}
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (profileErrors.url) {
                  setProfileErrors((prev) => ({ ...prev, url: undefined }));
                }
              }}
              onBlur={() =>
                setProfileErrors((prev) => ({ ...prev, url: validateUrl(url) }))
              }
              error={profileErrors.url}
              hint="Must start with http:// or https://"
              placeholder="https://example.com/health"
            />
            <div className="row-wrap">
              <Button variant="accent" type="submit">
                Validate &amp; save
              </Button>
              <Button
                variant="soft"
                onClick={() => {
                  setName('');
                  setEmail('');
                  setUrl('');
                  setProfileErrors({});
                }}
              >
                Reset
              </Button>
            </div>
          </form>
        </Card>

        <Card>
          <form className="stack-sm" noValidate onSubmit={handleNotesSubmit}>
            <h2 className="so-section-title" style={{ margin: 0 }}>
              Select &amp; Textarea Form
            </h2>
            <p className="so-field-hint" style={{ margin: 0 }}>
              Required dropdown choice and minimum-length notes with inline error messaging.
            </p>
            <SelectField
              ref={categoryRef as React.RefObject<HTMLSelectElement>}
              label="Category"
              required
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                if (notesErrors.category) {
                  setNotesErrors((prev) => ({ ...prev, category: undefined }));
                }
              }}
              onBlur={() =>
                setNotesErrors((prev) => ({
                  ...prev,
                  category: category ? undefined : 'Choose a category.',
                }))
              }
              error={notesErrors.category}
              options={[
                { value: '', label: 'Select a category…' },
                { value: 'ops', label: 'Operations' },
                { value: 'finance', label: 'Finance' },
                { value: 'tasks', label: 'Tasks' },
              ]}
            />
            <TextAreaField
              ref={notesRef as React.RefObject<HTMLTextAreaElement>}
              label="Notes"
              required
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                if (notesErrors.notes) {
                  setNotesErrors((prev) => ({ ...prev, notes: undefined }));
                }
              }}
              onBlur={() =>
                setNotesErrors((prev) => ({
                  ...prev,
                  notes:
                    notes.trim().length < 10
                      ? 'Add at least 10 characters of context.'
                      : undefined,
                }))
              }
              error={notesErrors.notes}
              hint="Minimum 10 characters."
              placeholder="Write a short note…"
            />
            <div className="row-wrap">
              <Button variant="accent" type="submit">
                Submit note
              </Button>
            </div>
          </form>
        </Card>
      </div>

      <div className="design-grid-2">
        <CheckboxGroupCard />
        <ServerErrorCard />
      </div>
    </div>
  );
}
