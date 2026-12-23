"use client";

import { useRef, useState } from "react";
import { Button, Card, SelectField, TextAreaField, useToast } from "@super-os/ui";

type NotesErrors = {
  category?: string;
  notes?: string;
};

export function FeedbackNotesFormCard() {
  const { toast } = useToast();
  const [category, setCategory] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<NotesErrors>({});
  const categoryRef = useRef<HTMLSelectElement>(null);
  const notesRef = useRef<HTMLTextAreaElement>(null);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const next: NotesErrors = {
      category: category ? undefined : "Choose a category.",
      notes: notes.trim().length < 10 ? "Add at least 10 characters of context." : undefined,
    };
    setErrors(next);
    if (next.category) return categoryRef.current?.focus();
    if (next.notes) return notesRef.current?.focus();

    toast({
      tone: "info",
      title: "Note submitted",
      description: `Saved under ${category}.`,
    });
  }

  return (
    <Card>
      <form className="stack-sm" noValidate onSubmit={handleSubmit}>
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
            if (errors.category) setErrors((prev) => ({ ...prev, category: undefined }));
          }}
          onBlur={() =>
            setErrors((prev) => ({
              ...prev,
              category: category ? undefined : "Choose a category.",
            }))
          }
          error={errors.category}
          options={[
            { value: "", label: "Select a category…" },
            { value: "ops", label: "Operations" },
            { value: "finance", label: "Finance" },
            { value: "tasks", label: "Tasks" },
          ]}
        />
        <TextAreaField
          ref={notesRef as React.RefObject<HTMLTextAreaElement>}
          label="Notes"
          required
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            if (errors.notes) setErrors((prev) => ({ ...prev, notes: undefined }));
          }}
          onBlur={() =>
            setErrors((prev) => ({
              ...prev,
              notes:
                notes.trim().length < 10 ? "Add at least 10 characters of context." : undefined,
            }))
          }
          error={errors.notes}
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
  );
}
