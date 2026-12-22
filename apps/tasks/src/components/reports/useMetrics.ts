'use client';

import { useQuery } from '@super-os/ui';
import { fetchMetrics } from '../../lib/api/tasks';

export function useMetrics(apiBase: string) {
  const metricsQuery = useQuery({
    queryKey: ['metrics', apiBase] as const,
    queryFn: ({ signal }) => fetchMetrics(apiBase, signal),
  });

  const error = metricsQuery.error
    ? metricsQuery.error instanceof Error
      ? metricsQuery.error.message
      : 'Unable to reach API'
    : null;

  return {
    metrics: metricsQuery.data ?? null,
    loading: metricsQuery.isLoading,
    error,
  };
}
