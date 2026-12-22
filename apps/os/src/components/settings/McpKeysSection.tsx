'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  ALL_MCP_KEY_SCOPES,
  type McpKeyEntity,
  type McpKeyScope,
} from '@super-os/contracts';
import { Alert, Badge, Button, Card, InputField } from '@super-os/ui';
import { createMcpKey, listMcpKeys, revokeMcpKey } from './mcpKeysApi';

const SCOPE_DESCRIPTIONS: Record<McpKeyScope, string> = {
  'health:read': 'Read API status and active database driver (health_check).',
  'ports:read': 'List monitored services and ping status (ports_list).',
  'ports:write':
    'Add, update, ping, or delete monitored services (ports_add, ports_update, ports_delete, ports_ping).',
  'tasks:read': 'List and read tasks (tasks_list, tasks_get).',
  'tasks:write':
    'Create, update, or delete tasks (tasks_create, tasks_update, tasks_delete).',
};

function formatTimestamp(iso: string | null): string {
  if (!iso) return 'Never';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString();
}

export function McpKeysSection({ apiBase }: { apiBase: string }) {
  const [keys, setKeys] = useState<McpKeyEntity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [label, setLabel] = useState('');
  const [scopes, setScopes] = useState<McpKeyScope[]>([...ALL_MCP_KEY_SCOPES]);
  const [creating, setCreating] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const [createdToken, setCreatedToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setKeys(await listMcpKeys(apiBase));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load API keys.');
    } finally {
      setLoading(false);
    }
  }, [apiBase]);

  useEffect(() => {
    let active = true;
    listMcpKeys(apiBase)
      .then((list) => {
        if (!active) return;
        setKeys(list);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load API keys.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [apiBase]);

  const toggleScope = (scope: McpKeyScope) => {
    setScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope],
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = label.trim();
    if (!trimmed || scopes.length === 0) return;

    setCreating(true);
    setError(null);
    setCopied(false);
    try {
      const res = await createMcpKey(apiBase, { label: trimmed, scopes });
      setCreatedToken(res.token);
      setLabel('');
      setKeys((prev) => [res.key, ...prev]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to create API key.',
      );
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (id: string) => {
    setRevokingId(id);
    setError(null);
    try {
      const updated = await revokeMcpKey(apiBase, id);
      setKeys((prev) => prev.map((k) => (k.id === id ? updated : k)));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to revoke API key.',
      );
    } finally {
      setRevokingId(null);
    }
  };

  const handleCopy = async () => {
    if (!createdToken) return;
    try {
      await navigator.clipboard.writeText(createdToken);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Card>
      <section
        className="settings-section"
        aria-labelledby="settings-mcp-keys-heading"
      >
        <h2 id="settings-mcp-keys-heading" className="settings-heading">
          API Keys (MCP Agents)
        </h2>

        {error && <Alert tone="danger">{error}</Alert>}

        {createdToken && (
          <Alert tone="warn" title="Copy this token now — it will not be shown again">
            <div className="settings-token-reveal">
              <code className="settings-token-code">{createdToken}</code>
              <div className="settings-token-actions">
                <Button variant="accent" onClick={handleCopy}>
                  {copied ? 'Copied' : 'Copy'}
                </Button>
                <Button
                  variant="soft"
                  onClick={() => setCreatedToken(null)}
                >
                  Dismiss
                </Button>
              </div>
            </div>
          </Alert>
        )}

        <form className="settings-key-form" onSubmit={handleCreate}>
          <div className="settings-key-field">
            <label className="so-field-label" htmlFor="mcp-agent-label">
              Agent label
            </label>
            <div className="settings-key-form-row">
              <InputField
                id="mcp-agent-label"
                placeholder="e.g. grook, cursor, n8n"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
              />
              <Button
                type="submit"
                variant="accent"
                disabled={creating || !label.trim() || scopes.length === 0}
              >
                {creating ? 'Generating...' : 'Generate Key'}
              </Button>
            </div>
          </div>

          <div className="settings-scope-table-wrap">
            <table className="settings-scope-table" aria-label="Key permissions">
              <thead>
                <tr>
                  <th>Permission</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {ALL_MCP_KEY_SCOPES.map((scope) => {
                  const checked = scopes.includes(scope);
                  return (
                    <tr key={scope}>
                      <td>
                        <label className="settings-scope-check">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleScope(scope)}
                          />
                          <code>{scope}</code>
                        </label>
                      </td>
                      <td className="settings-scope-desc">
                        {SCOPE_DESCRIPTIONS[scope]}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </form>

        {loading ? (
          <p className="settings-muted">Loading keys...</p>
        ) : keys.length === 0 ? (
          <p className="settings-muted">No per-agent keys created yet.</p>
        ) : (
          <div className="settings-key-list">
            {keys.map((item) => {
              const revoked = Boolean(item.revokedAt);
              return (
                <div
                  key={item.id}
                  className={`settings-key-row${revoked ? ' is-revoked' : ''}`}
                >
                  <div className="settings-key-main">
                    <div className="settings-key-title">
                      <strong>{item.label}</strong>
                      <code className="settings-key-prefix">{item.prefix}</code>
                      <Badge tone={revoked ? 'move' : 'exercise'}>
                        {revoked ? 'Revoked' : 'Active'}
                      </Badge>
                    </div>
                    <div className="settings-key-meta">
                      <span>Last used: {formatTimestamp(item.lastUsedAt)}</span>
                      {revoked && (
                        <span>
                          Revoked: {formatTimestamp(item.revokedAt)}
                        </span>
                      )}
                    </div>
                    <div className="settings-key-scopes">
                      {item.scopes.map((scope) => (
                        <Badge key={scope} tone="muted">
                          {scope}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  {!revoked && (
                    <Button
                      variant="danger"
                      disabled={revokingId === item.id}
                      onClick={() => void handleRevoke(item.id)}
                    >
                      {revokingId === item.id ? 'Revoking...' : 'Revoke'}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </Card>
  );
}
