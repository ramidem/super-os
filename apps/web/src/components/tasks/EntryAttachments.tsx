"use client";

import { Button, PlusIcon, TrashIcon } from "@super-os/ui";
import { formatBytes, useAttachmentForm } from "./useAttachmentForm";

export function EntryAttachments({
  apiBase,
  entryId,
  readOnly = false,
}: {
  apiBase: string;
  entryId: string;
  readOnly?: boolean;
}) {
  const {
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
  } = useAttachmentForm(apiBase, entryId);

  return (
    <div className="tasks-attachments">
      <div className="tasks-attachments-header">
        <span className="tasks-inspector-heading">Attachments ({attachments.length})</span>
        {!readOnly ? (
          <label className="tasks-attachment-upload">
            <input
              type="file"
              className="tasks-sr-file"
              disabled={saving}
              onChange={(e) => void handleFilePick(e)}
            />
            <span>{saving ? "Uploading…" : "Upload file"}</span>
          </label>
        ) : null}
      </div>

      {error ? <p className="tasks-attachment-error">{error}</p> : null}

      {loading ? (
        <p className="so-secondary">Loading attachments…</p>
      ) : attachments.length > 0 ? (
        <ul className="tasks-attachment-list">
          {attachments.map((att) => (
            <li key={att.id} className="tasks-attachment-item">
              <a
                href={att.url}
                target="_blank"
                rel="noreferrer"
                download={att.url.startsWith("data:") ? att.name : undefined}
                className="tasks-gtd-link"
              >
                {att.name}
              </a>
              <span className="so-secondary">{att.size > 0 ? formatBytes(att.size) : "Link"}</span>
              {!readOnly ? (
                <button
                  type="button"
                  className="tasks-icon-btn"
                  aria-label={`Remove ${att.name}`}
                  onClick={() => void deleteAttachment(att.id)}
                >
                  <TrashIcon size={13} />
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      {!readOnly ? (
        <div className="tasks-attachment-link-row">
          <input
            type="text"
            className="tasks-inspector-input"
            placeholder="Label (optional)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            type="url"
            className="tasks-inspector-input"
            placeholder="https://..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <Button
            type="button"
            variant="soft"
            disabled={saving || !url.trim()}
            onClick={() => void handleAddLink()}
            aria-label="Add attachment link"
          >
            <PlusIcon size={14} />
          </Button>
        </div>
      ) : null}
    </div>
  );
}
