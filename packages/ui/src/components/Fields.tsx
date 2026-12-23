import React, { forwardRef, useId } from "react";

interface FieldBaseProps {
  label?: string;
  hint?: string;
  error?: string;
}

function useFieldMeta(id?: string, error?: string, hint?: string, ariaDescribedBy?: string) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const messageId = `${fieldId}-msg`;
  const describedBy =
    [ariaDescribedBy, error || hint ? messageId : undefined].filter(Boolean).join(" ") || undefined;
  return { fieldId, messageId, describedBy };
}

function FieldShell({
  fieldId,
  messageId,
  label,
  required,
  error,
  hint,
  children,
}: {
  fieldId: string;
  messageId: string;
  label?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="so-field">
      {label && (
        <label className="so-field-label" htmlFor={fieldId}>
          {label}
          {required ? (
            <span className="so-field-req" aria-hidden="true">
              {" "}
              *
            </span>
          ) : null}
        </label>
      )}
      {children}
      {error ? (
        <span id={messageId} className="so-field-error">
          <span aria-hidden="true">! </span>
          {error}
        </span>
      ) : hint ? (
        <span id={messageId} className="so-field-hint">
          {hint}
        </span>
      ) : (
        <span className="so-field-hint so-field-msg-empty" aria-hidden="true">
          {"\u00a0"}
        </span>
      )}
    </div>
  );
}

export interface InputFieldProps
  extends React.InputHTMLAttributes<HTMLInputElement>, FieldBaseProps {
  tone?: "stand" | "notes";
}

export const InputField = forwardRef<HTMLInputElement, InputFieldProps>(function InputField(
  {
    label,
    hint,
    error,
    tone = "stand",
    id,
    className = "",
    "aria-describedby": ariaDescribedBy,
    ...props
  },
  ref,
) {
  const meta = useFieldMeta(id, error, hint, ariaDescribedBy);
  const inputClass = `so-input ${tone === "notes" ? "so-input-notes" : ""} ${className}`.trim();

  return (
    <FieldShell {...meta} label={label} required={props.required} error={error} hint={hint}>
      <input
        ref={ref}
        id={meta.fieldId}
        className={inputClass}
        aria-invalid={Boolean(error)}
        aria-describedby={meta.describedBy}
        {...props}
      />
    </FieldShell>
  );
});

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectFieldProps
  extends React.SelectHTMLAttributes<HTMLSelectElement>, FieldBaseProps {
  options: SelectOption[];
}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(function SelectField(
  {
    label,
    hint,
    error,
    options,
    id,
    className = "",
    "aria-describedby": ariaDescribedBy,
    ...props
  },
  ref,
) {
  const meta = useFieldMeta(id, error, hint, ariaDescribedBy);

  return (
    <FieldShell {...meta} label={label} required={props.required} error={error} hint={hint}>
      <select
        ref={ref}
        id={meta.fieldId}
        className={`so-input so-select ${className}`.trim()}
        aria-invalid={Boolean(error)}
        aria-describedby={meta.describedBy}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
});

export interface TextAreaFieldProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement>, FieldBaseProps {
  tone?: "stand" | "notes";
}

export const TextAreaField = forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(
  function TextAreaField(
    {
      label,
      hint,
      error,
      tone = "notes",
      id,
      className = "",
      "aria-describedby": ariaDescribedBy,
      ...props
    },
    ref,
  ) {
    const meta = useFieldMeta(id, error, hint, ariaDescribedBy);
    const areaClass =
      `so-input so-textarea ${tone === "notes" ? "so-input-notes" : ""} ${className}`.trim();

    return (
      <FieldShell {...meta} label={label} required={props.required} error={error} hint={hint}>
        <textarea
          ref={ref}
          id={meta.fieldId}
          className={areaClass}
          aria-invalid={Boolean(error)}
          aria-describedby={meta.describedBy}
          {...props}
        />
      </FieldShell>
    );
  },
);
