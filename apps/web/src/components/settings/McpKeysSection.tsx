'use client';

import { useState } from 'react';
import {
  ALL_MCP_KEY_SCOPES,
  type McpKeyScope,
} from '@super-os/contracts';
import { Alert, Button, Card, InputField } from '@super-os/ui';
import { useMcpKeys } from './useMcpKeys';
import { McpKeyList } from './McpKeyList';

const SCOPE_DESCRIPTIONS: Record<McpKeyScope, string> = {
  'health:read': 'Read API status and active database driver (health_check).',
  'ports:read': 'List monitored services and ping status (ports_list).',
  'ports:write':
    'Add, update, ping, or delete monitored services (ports_add, ports_update, ports_delete, ports_ping).',
  'tasks:read': 'List and read tasks (tasks_list, tasks_get).',
  'tasks:write':
    'Create, update, act on, or delete tasks (tasks_create, tasks_update, tasks_act, tasks_delete).',
};

export function McpKeysSection({ apiBase }: { apiBase: string }) {
  const { keys, loading, error, creating, revokingId, createKey, revokeKey } =
    useMcpKeys(apiBase);

  const [label, setLabel] = useState('');
  const [scopes, setScopes] = useState<McpKeyScope[]>([...ALL_MCP_KEY_SCOPES]);

  const [createdToken, setCreatedToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const toggleScope = (scope: McpKeyScope) => {
    setScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope],
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = label.trim();
    if (!trimmed || scopes.length === 0) return;

    setCopied(false);
    try {
      const res = await createKey({ label: trimmed, scopes });
      setCreatedToken(res.token);
      setLabel('');
    } catch {
      // handled by useMcpKeys
    }
  };

  const handleRevoke = async (id: string) => {
    try {
      await revokeKey(id);
    } catch {
      // handled by useMcpKeys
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

        <McpKeyList
          keys={keys}
          loading={loading}
          revokingId={revokingId}
          onRevoke={(id) => void handleRevoke(id)}
        />
      </section>
    </Card>
  );
}
