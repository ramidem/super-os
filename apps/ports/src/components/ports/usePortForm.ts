'use client';

import { useCallback, useRef, useState } from 'react';
import type { PortEntity } from '@super-os/contracts';
import { useToast } from '@super-os/ui';
import { validateName, validateUrl } from './AddPortSheet';
import { savePortRequest } from '../../lib/api/ports';

export function usePortForm({
  apiBase,
  onSaved,
}: {
  apiBase: string;
  onSaved: (saved: PortEntity, isEdit: boolean) => void;
}) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editingPort, setEditingPort] = useState<PortEntity | null>(null);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; url?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const urlRef = useRef<HTMLInputElement>(null);

  const openAdd = useCallback(() => {
    setEditingPort(null);
    setName('');
    setUrl('');
    setFormError(null);
    setFieldErrors({});
    setOpen(true);
  }, []);

  const openEdit = useCallback((port: PortEntity) => {
    setEditingPort(port);
    setName(port.name);
    setUrl(port.url);
    setFormError(null);
    setFieldErrors({});
    setOpen(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setEditingPort(null);
    setFormError(null);
    setFieldErrors({});
  }, []);

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const nextErrors = {
        name: validateName(name),
        url: validateUrl(url),
      };
      setFieldErrors(nextErrors);
      if (nextErrors.name) {
        nameRef.current?.focus();
        return;
      }
      if (nextErrors.url) {
        urlRef.current?.focus();
        return;
      }

      setSaving(true);
      setFormError(null);
      try {
        const isEdit = Boolean(editingPort);
        const saved = await savePortRequest(
          apiBase,
          { name: name.trim(), url: url.trim() },
          editingPort?.id,
        );
        close();
        toast({
          tone: 'success',
          title: isEdit ? 'Service updated' : 'Service added',
          description: `Pinging ${saved.name}…`,
        });
        onSaved(saved, isEdit);
      } catch (err) {
        setFormError(err instanceof Error ? err.message : 'Could not save URL');
      } finally {
        setSaving(false);
      }
    },
    [apiBase, close, editingPort, name, onSaved, toast, url],
  );

  return {
    open,
    isEdit: Boolean(editingPort),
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
    openAdd,
    openEdit,
    close,
    handleSubmit,
  };
}
