'use client';

import type { McpKeyEntity } from '@super-os/contracts';
import { Badge, Button } from '@super-os/ui';

function formatTimestamp(iso: string | null): string {
  if (!iso) return 'Never';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString();
}

export interface McpKeyListProps {
  keys: McpKeyEntity[];
  loading: boolean;
  revokingId: string | null;
  onRevoke: (id: string) => void;
}

export function McpKeyList({
  keys,
  loading,
  revokingId,
  onRevoke,
}: McpKeyListProps) {
  if (loading) {
    return <p className="settings-muted">Loading keys...</p>;
  }

  if (keys.length === 0) {
    return <p className="settings-muted">No per-agent keys created yet.</p>;
  }

  return (
    <div className="settings-key-list-section">
      <h3 className="settings-subheading">Issued Keys</h3>
      <div className="settings-key-list">
        {keys.map((item) => {
          const revoked = Boolean(item.revokedAt);
          return (
            <div
              key={item.id}
              className={`settings-key-row${revoked ? ' is-revoked' : ''}`}
            >
              <div className="settings-key-actions">
                {!revoked ? (
                  <>
                    <Badge className="settings-key-chip" tone="exercise">
                      Active
                    </Badge>
                    <Button
                      className="settings-key-chip settings-key-end"
                      variant="danger"
                      disabled={revokingId === item.id}
                      onClick={() => onRevoke(item.id)}
                    >
                      {revokingId === item.id ? 'Revoking...' : 'Revoke'}
                    </Button>
                  </>
                ) : (
                  <Badge
                    className="settings-key-chip settings-key-end"
                    tone="danger"
                  >
                    Revoked
                  </Badge>
                )}
              </div>

              <div className="settings-key-title">
                <strong>{item.label}</strong>
                <code className="settings-key-prefix">{item.prefix}</code>
              </div>

              <div className="settings-key-meta">
                <span>Last used: {formatTimestamp(item.lastUsedAt)}</span>
                {revoked && (
                  <span>Revoked: {formatTimestamp(item.revokedAt)}</span>
                )}
              </div>

              <div className="settings-key-scopes">
                {item.scopes.map((scope) => (
                  <Badge key={scope} className="settings-scope-badge" tone="muted">
                    {scope}
                  </Badge>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
