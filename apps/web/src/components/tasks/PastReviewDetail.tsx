"use client";

import Link from "next/link";
import { useEffect } from "react";
import type { PutWeeklyReviewInput, WeeklyReviewEntity } from "@super-os/contracts";
import {
  Badge,
  Card,
  EmptyState,
  Skeleton,
  SparklesIcon,
  useMutation,
  useQuery,
  useQueryClient,
  useToast,
} from "@super-os/ui";
import { fetchReviews, saveReview, toFriendlyApiError } from "../../lib/api/tasks";
import { AppShellHeader } from "../layout/AppShellHeader";
import { useSettings } from "../settings/SettingsProvider";
import { GtdTaskRow } from "./GtdTaskRow";
import { ReflectionForm, type ReflectionValues } from "./ReflectionForm";
import type { GtdTask } from "./staticTasks";
import { useRememberPage } from "./useTabNavigation";

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ??
  process.env.NEXT_PUBLIC_API_LOCAL_URL ??
  ""
).replace(/\/$/, "");

export function PastReviewDetail({ reviewId }: { reviewId: string }) {
  const { toast } = useToast();
  const { apiBaseUrl } = useSettings();
  const apiBase = (apiBaseUrl.trim() || DEFAULT_API_BASE).replace(/\/$/, "");
  const queryClient = useQueryClient();
  useRememberPage("/past-reviews");

  const reviewsQuery = useQuery({
    queryKey: ["reviews", apiBase],
    queryFn: ({ signal }) => fetchReviews(apiBase, signal),
  });

  useEffect(() => {
    if (!reviewsQuery.error) return;
    toast({
      tone: "danger",
      title: "Unable to load review",
      description: toFriendlyApiError(reviewsQuery.error, "load weekly review"),
    });
  }, [reviewsQuery.error, toast]);

  const updateMutation = useMutation({
    mutationFn: ({ week, input }: { week: string; input: PutWeeklyReviewInput }) =>
      saveReview(apiBase, week, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["reviews", apiBase] });
    },
  });

  const entry: WeeklyReviewEntity | undefined = (reviewsQuery.data ?? []).find(
    (r) => r.id === reviewId || r.week === reviewId,
  );
  const linked = (entry?.linkedEntries ?? []) as GtdTask[];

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

  return (
    <main className="so-main">
      <AppShellHeader
        currentId="tasks"
        statusPill={entry?.week ?? reviewId}
        trailing={
          <Link
            href="/past-reviews"
            className="tasks-gtd-link so-secondary"
            style={{ fontSize: "0.84rem" }}
          >
            All past reviews
          </Link>
        }
      />

      {reviewsQuery.isLoading ? (
        <Skeleton height={160} />
      ) : !entry ? (
        <EmptyState
          icon={<SparklesIcon size={24} />}
          title="Review not found"
          description={`No saved review matched "${reviewId}".`}
        />
      ) : (
        <Card className="tasks-review-card">
          <div className="tasks-row-top">
            <div className="tasks-meta-icon">
              <Badge tone="accent">{entry.week}</Badge>
              <span className="so-secondary" style={{ fontSize: "0.82rem" }}>
                {entry.savedAt}
              </span>
            </div>
            {linked.length > 0 ? <Badge tone="muted">{linked.length} tasks</Badge> : null}
          </div>

          {linked.length > 0 ? (
            <div className="tasks-linked-section">
              <span className="tasks-past-label">Linked tasks</span>
              <div className="tasks-stack">
                {linked.map((t) => (
                  <GtdTaskRow key={t.id} task={t} readOnly />
                ))}
              </div>
            </div>
          ) : null}

          <ReflectionForm
            idPrefix={entry.id}
            initialWell={entry.wentWell}
            initialWrong={entry.wentWrong}
            initialImprove={entry.toImprove}
            submitLabel="Update review"
            onSave={(values) => handleUpdate(entry.week, values)}
          />
        </Card>
      )}
    </main>
  );
}
