"use client";

import type { CreateAttachmentInput } from "@super-os/contracts";
import { useMutation, useQuery, useQueryClient } from "@super-os/ui";
import { createAttachment, deleteAttachment, fetchAttachments } from "../../lib/api/tasks";

export function useAttachments(apiBase: string, entryId: string | null) {
  const queryClient = useQueryClient();
  const key = ["attachments", apiBase, entryId] as const;

  const query = useQuery({
    queryKey: key,
    enabled: Boolean(entryId),
    queryFn: ({ signal }) => fetchAttachments(apiBase, entryId!, signal),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: key });

  const createMutation = useMutation({
    mutationFn: (input: CreateAttachmentInput) => createAttachment(apiBase, input),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAttachment(apiBase, id),
    onSuccess: invalidate,
  });

  return {
    attachments: query.data ?? [],
    loading: query.isLoading,
    createAttachment: createMutation.mutateAsync,
    deleteAttachment: deleteMutation.mutateAsync,
  };
}
