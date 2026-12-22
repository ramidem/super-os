'use client';

import { useState } from 'react';
import type {
  CreateMcpKeyInput,
  McpKeyEntity,
} from '@super-os/contracts';
import { useMutation, useQuery, useQueryClient } from '@super-os/ui';
import {
  createMcpKey,
  listMcpKeys,
  revokeMcpKey,
} from '../../lib/api/mcpKeys';

export function useMcpKeys(apiBase: string) {
  const queryClient = useQueryClient();
  const queryKey = ['mcp-keys', apiBase] as const;
  const [actionError, setActionError] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const keysQuery = useQuery({
    queryKey,
    queryFn: ({ signal }) => listMcpKeys(apiBase, signal),
  });

  const createMutation = useMutation({
    mutationFn: (input: CreateMcpKeyInput) => createMcpKey(apiBase, input),
    onMutate: () => setActionError(null),
    onSuccess: (res) => {
      queryClient.setQueryData<McpKeyEntity[]>(queryKey, (prev = []) => [
        res.key,
        ...prev,
      ]);
    },
    onError: (err) => {
      setActionError(
        err instanceof Error ? err.message : 'Failed to create API key.',
      );
    },
  });

  const revokeMutation = useMutation({
    mutationFn: (id: string) => revokeMcpKey(apiBase, id),
    onMutate: (id) => {
      setActionError(null);
      setRevokingId(id);
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<McpKeyEntity[]>(queryKey, (prev = []) =>
        prev.map((k) => (k.id === updated.id ? updated : k)),
      );
    },
    onError: (err) => {
      setActionError(
        err instanceof Error ? err.message : 'Failed to revoke API key.',
      );
    },
    onSettled: () => setRevokingId(null),
  });

  const loadError = keysQuery.error
    ? keysQuery.error instanceof Error
      ? keysQuery.error.message
      : 'Failed to load API keys.'
    : null;

  return {
    keys: keysQuery.data ?? [],
    loading: keysQuery.isLoading,
    error: actionError ?? loadError,
    creating: createMutation.isPending,
    revokingId,
    createKey: createMutation.mutateAsync,
    revokeKey: revokeMutation.mutateAsync,
  };
}
