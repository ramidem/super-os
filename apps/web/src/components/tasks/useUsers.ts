"use client";

import { useQuery } from "@super-os/ui";
import { fetchUsers } from "../../lib/api/tasks";

export function useUsers(apiBase: string) {
  const query = useQuery({
    queryKey: ["users", apiBase],
    queryFn: ({ signal }) => fetchUsers(apiBase, signal),
    staleTime: 60_000,
  });

  return {
    users: query.data ?? [],
    loading: query.isLoading,
  };
}
