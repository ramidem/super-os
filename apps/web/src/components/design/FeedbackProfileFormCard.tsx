"use client";

import { useRef, useState } from "react";
import { Button, Card, InputField, useToast } from "@super-os/ui";

type ProfileErrors = {
  name?: string;
  email?: string;
  url?: string;
};

function validateName(value: string) {
  return value.trim().length < 2 ? "Enter at least 2 characters." : undefined;
}

function validateEmail(value: string) {
  const v = value.trim();
  if (!v) return "Email is required.";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? undefined : "Enter a valid email address.";
}

function validateUrl(value: string) {
  const v = value.trim();
  if (!v) return "Service URL is required.";
  try {
    const parsed = new URL(v);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "Use http:// or https://.";
    }
    return undefined;
  } catch {
    return "Enter a valid URL (e.g. https://example.com).";
  }
}

export function FeedbackProfileFormCard() {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [url, setUrl] = useState("");
  const [errors, setErrors] = useState<ProfileErrors>({});
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const urlRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const next: ProfileErrors = {
      name: validateName(name),
      email: validateEmail(email),
      url: validateUrl(url),
    };
    setErrors(next);
    if (next.name) return nameRef.current?.focus();
    if (next.email) return emailRef.current?.focus();
    if (next.url) return urlRef.current?.focus();

    toast({
      tone: "success",
      title: "Profile validated",
      description: "All fields passed client checks.",
    });
  }

  return (
    <Card>
      <form className="stack-sm" noValidate onSubmit={handleSubmit}>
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
            if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
          }}
          onBlur={() => setErrors((prev) => ({ ...prev, name: validateName(name) }))}
          error={errors.name}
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
            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
          }}
          onBlur={() => setErrors((prev) => ({ ...prev, email: validateEmail(email) }))}
          error={errors.email}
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
            if (errors.url) setErrors((prev) => ({ ...prev, url: undefined }));
          }}
          onBlur={() => setErrors((prev) => ({ ...prev, url: validateUrl(url) }))}
          error={errors.url}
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
              setName("");
              setEmail("");
              setUrl("");
              setErrors({});
            }}
          >
            Reset
          </Button>
        </div>
      </form>
    </Card>
  );
}
