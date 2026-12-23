"use client";

import type { CreateCollectionInput, UpdateCollectionInput } from "@super-os/contracts";
import { useMutation, useQuery, useQueryClient } from "@super-os/ui";
import {
  createCollection,
  deleteCollection,
  fetchCollections,
  updateCollection,
} from "../../lib/api/tasks";

export function useCollections(apiBase: string) {
  const queryClient = useQueryClient();
  const key = ["collections", apiBase] as const;

  const query = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => fetchCollections(apiBase, signal),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: key });

  const createMutation = useMutation({
    mutationFn: (input: CreateCollectionInput) => createCollection(apiBase, input),
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateCollectionInput }) =>
      updateCollection(apiBase, id, input),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteCollection(apiBase, id),
    onSuccess: invalidate,
  });

  return {
    collections: query.data ?? [],
    loading: query.isLoading,
    createCollection: createMutation.mutateAsync,
    updateCollection: updateMutation.mutateAsync,
    deleteCollection: deleteMutation.mutateAsync,
  };
}
