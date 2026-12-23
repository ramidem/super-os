"use client";

import { useId } from "react";
import { CloseIcon, ImageIcon, PlusIcon } from "@super-os/ui";
import { useAttachmentForm } from "./useAttachmentForm";

export function EntryAttachments({ apiBase, entryId }: { apiBase: string; entryId: string }) {
  const { attachments, loading, deleteAttachment, error, saving, handleFilePick } =
    useAttachmentForm(apiBase, entryId);
  const inputId = useId();

  return (
    <div className="tasks-attachments">
      <span className="tasks-inspector-heading">Attachments</span>
      {error ? <p className="tasks-attachment-error">{error}</p> : null}

      <ul className="tasks-attachment-list" aria-busy={loading || saving}>
        {attachments.map((att) => (
          <li key={att.id} className="tasks-attachment-item">
            <a
              href={att.url}
              target="_blank"
              rel="noreferrer"
              download={att.url.startsWith("data:") ? att.name : undefined}
              className="tasks-attachment-tile"
              title={att.name}
            >
              {att.mimeType.startsWith("image/") ? (
                <img src={att.url} alt={att.name} />
              ) : (
                <span className="tasks-attachment-name">{att.name}</span>
              )}
            </a>
            <button
              type="button"
              className="tasks-attachment-remove"
              aria-label={`Remove ${att.name}`}
              onClick={() => void deleteAttachment(att.id)}
            >
              <CloseIcon size={12} />
            </button>
          </li>
        ))}
        {attachments.length === 0 ? (
          <li>
            <label htmlFor={inputId} className="tasks-attachment-tile" aria-hidden="true">
              <ImageIcon size={24} />
            </label>
          </li>
        ) : null}
        <li>
          <label className="tasks-attachment-tile tasks-attachment-add">
            <input
              id={inputId}
              type="file"
              className="tasks-sr-file"
              aria-label="Upload file"
              disabled={saving}
              onChange={(e) => void handleFilePick(e)}
            />
            {saving ? "…" : <PlusIcon size={22} />}
          </label>
        </li>
      </ul>
    </div>
  );
}
