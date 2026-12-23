"use client";

import { useEffect, useState } from "react";
import type { PutWeeklyReviewInput, WeeklyReviewEntity } from "@super-os/contracts";
import { useMutation, useQuery, useQueryClient, useToast } from "@super-os/ui";
import { fetchReviews, saveReview, toFriendlyApiError } from "../../lib/api/tasks";
import { useSettings } from "../settings/SettingsProvider";
import { getCurrentIsoWeek } from "./gtdFilters";
import type { ReflectionValues } from "./ReflectionForm";

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ??
  process.env.NEXT_PUBLIC_API_LOCAL_URL ??
  ""
).replace(/\/$/, "");

export function usePastReviews() {
  const { toast } = useToast();
  const { apiBaseUrl } = useSettings();
  const apiBase = (apiBaseUrl.trim() || DEFAULT_API_BASE).replace(/\/$/, "");
  const queryClient = useQueryClient();
  const currentWeek = getCurrentIsoWeek();

  const reviewsQuery = useQuery({
    queryKey: ["reviews", apiBase],
    queryFn: ({ signal }) => fetchReviews(apiBase, signal),
  });
  const reviews: WeeklyReviewEntity[] = reviewsQuery.data ?? [];

  useEffect(() => {
    if (!reviewsQuery.error) return;
    toast({
      tone: "danger",
      title: "Unable to load reviews",
      description: toFriendlyApiError(reviewsQuery.error, "load weekly reviews"),
    });
  }, [reviewsQuery.error, toast]);

  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    [currentWeek]: true,
  });
  const [openTasksIds, setOpenTasksIds] = useState<Record<string, boolean>>({});

  const updateMutation = useMutation({
    mutationFn: ({ week, input }: { week: string; input: PutWeeklyReviewInput }) =>
      saveReview(apiBase, week, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["reviews", apiBase] });
    },
  });

  const toggleOpen = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleTasksOpen = (id: string) => {
    setOpenTasksIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleUpdate = async (week: string, values: ReflectionValues) => {
    try {
      await updateMutation.mutateAsync({ week, input: values });
      toast({ tone: "success", title: `Updated ${week}` });
    } catch (err) {
      toast({
        tone: "danger",
        title: "Update failed",
        description: err instanceof Error ? err.message : "Request failed",
      });
    }
  };

  return {
    reviews,
    isLoading: reviewsQuery.isLoading,
    openIds,
    openTasksIds,
    toggleOpen,
    toggleTasksOpen,
    handleUpdate,
  };
}
