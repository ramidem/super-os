"use client";

import { useState, type ChangeEvent } from "react";
import { useAttachments } from "./useAttachments";

const MAX_INLINE_FILE_BYTES = 512 * 1024;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}

export function useAttachmentForm(apiBase: string, entryId: string) {
  const { attachments, loading, createAttachment, deleteAttachment } = useAttachments(
    apiBase,
    entryId,
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleFilePick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    if (file.size > MAX_INLINE_FILE_BYTES) {
      setError("Files must be 512 KB or smaller.");
      return;
    }
    setSaving(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      await createAttachment({
        entryId,
        name: file.name,
        mimeType: file.type || "application/octet-stream",
        size: file.size,
        url: dataUrl,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setSaving(false);
    }
  };

  return {
    attachments,
    loading,
    deleteAttachment,
    error,
    saving,
    handleFilePick,
  };
}
