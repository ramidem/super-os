"use client";

import { useState, type ChangeEvent } from "react";
import { useAttachments } from "./useAttachments";

const MAX_INLINE_FILE_BYTES = 512 * 1024;

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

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
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleFilePick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    if (file.size > MAX_INLINE_FILE_BYTES) {
      setError("Files over 512 KB should be linked by URL.");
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

  const handleAddLink = async () => {
    const trimmedUrl = url.trim();
    if (!trimmedUrl) return;
    setError(null);
    setSaving(true);
    try {
      await createAttachment({
        entryId,
        name: name.trim() || trimmedUrl.split("/").pop() || "Link",
        mimeType: "text/uri-list",
        size: 0,
        url: trimmedUrl,
      });
      setName("");
      setUrl("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add attachment");
    } finally {
      setSaving(false);
    }
  };

  return {
    attachments,
    loading,
    deleteAttachment,
    name,
    setName,
    url,
    setUrl,
    error,
    saving,
    handleFilePick,
    handleAddLink,
  };
}
