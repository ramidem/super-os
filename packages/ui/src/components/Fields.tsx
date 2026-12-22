import React, { forwardRef, useId } from 'react';

export interface InputFieldProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  tone?: 'stand' | 'notes';
}

export const InputField = forwardRef<HTMLInputElement, InputFieldProps>(
  function InputField(
    {
      label,
      hint,
      error,
      tone = 'stand',
      id,
      className = '',
      'aria-describedby': ariaDescribedBy,
      ...props
    },
    ref,
  ) {
    const autoId = useId();
    const fieldId = id ?? autoId;
    const messageId = `${fieldId}-msg`;
    const hasMessage = Boolean(error || hint);
    const describedBy =
      [ariaDescribedBy, hasMessage ? messageId : undefined]
        .filter(Boolean)
        .join(' ') || undefined;
    const inputClass =
      `so-input ${tone === 'notes' ? 'so-input-notes' : ''} ${className}`.trim();

    return (
      <div className="so-field">
        {label && (
          <label className="so-field-label" htmlFor={fieldId}>
            {label}
            {props.required ? (
              <span className="so-field-req" aria-hidden="true">
                {' '}
                *
              </span>
            ) : null}
          </label>
        )}
        <input
          ref={ref}
          id={fieldId}
          className={inputClass}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...props}
        />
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
            {'\u00a0'}
          </span>
        )}
      </div>
    );
  },
);

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectFieldProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  options: SelectOption[];
}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(
  function SelectField(
    {
      label,
      hint,
      error,
      options,
      id,
      className = '',
      'aria-describedby': ariaDescribedBy,
      ...props
    },
    ref,
  ) {
    const autoId = useId();
    const fieldId = id ?? autoId;
    const messageId = `${fieldId}-msg`;
    const hasMessage = Boolean(error || hint);
    const describedBy =
      [ariaDescribedBy, hasMessage ? messageId : undefined]
        .filter(Boolean)
        .join(' ') || undefined;

    return (
      <div className="so-field">
        {label && (
          <label className="so-field-label" htmlFor={fieldId}>
            {label}
            {props.required ? (
              <span className="so-field-req" aria-hidden="true">
                {' '}
                *
              </span>
            ) : null}
          </label>
        )}
        <select
          ref={ref}
          id={fieldId}
          className={`so-input so-select ${className}`.trim()}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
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
            {'\u00a0'}
          </span>
        )}
      </div>
    );
  },
);

export interface TextAreaFieldProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
  tone?: 'stand' | 'notes';
}

export const TextAreaField = forwardRef<
  HTMLTextAreaElement,
  TextAreaFieldProps
>(function TextAreaField(
  {
    label,
    hint,
    error,
    tone = 'notes',
    id,
    className = '',
    'aria-describedby': ariaDescribedBy,
    ...props
  },
  ref,
) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const messageId = `${fieldId}-msg`;
  const hasMessage = Boolean(error || hint);
  const describedBy =
    [ariaDescribedBy, hasMessage ? messageId : undefined]
      .filter(Boolean)
      .join(' ') || undefined;
  const areaClass =
    `so-input so-textarea ${tone === 'notes' ? 'so-input-notes' : ''} ${className}`.trim();

  return (
    <div className="so-field">
      {label && (
        <label className="so-field-label" htmlFor={fieldId}>
          {label}
          {props.required ? (
            <span className="so-field-req" aria-hidden="true">
              {' '}
              *
            </span>
          ) : null}
        </label>
      )}
      <textarea
        ref={ref}
        id={fieldId}
        className={areaClass}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        {...props}
      />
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
          {'\u00a0'}
        </span>
      )}
    </div>
  );
});
