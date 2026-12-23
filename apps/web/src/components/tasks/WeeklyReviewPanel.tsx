"use client";

import Link from "next/link";
import { useState } from "react";
import type { PutWeeklyReviewInput } from "@super-os/contracts";
import {
  Badge,
  Button,
  ChevronIcon,
  Disclosure,
  useMutation,
  useQuery,
  useQueryClient,
  useToast,
} from "@super-os/ui";
import { fetchReviews, saveReview } from "../../lib/api/tasks";
import { useSettings } from "../settings/SettingsProvider";
import { getCurrentIsoWeek } from "./gtdFilters";
import { ReflectionForm, type ReflectionValues } from "./ReflectionForm";
import { buildReviewSteps, type ReviewStepId } from "./reviewSteps";
import { ReviewTriageSheet } from "./ReviewTriageSheet";
import type { useTaskBoardActions } from "./useTaskBoardActions";

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ??
  process.env.NEXT_PUBLIC_API_LOCAL_URL ??
  ""
).replace(/\/$/, "");

export function WeeklyReviewPanel({
  week,
  board,
  children,
}: {
  week?: string;
  board: ReturnType<typeof useTaskBoardActions>;
  /** Shown between the review steps and the reflection. */
  children?: React.ReactNode;
}) {
  const { tasks } = board;
  const { toast } = useToast();
  const { apiBaseUrl } = useSettings();
  const apiBase = (apiBaseUrl.trim() || DEFAULT_API_BASE).replace(/\/$/, "");
  const queryClient = useQueryClient();
  const currentWeek = week ?? getCurrentIsoWeek();
  const [activeStep, setActiveStep] = useState<ReviewStepId | null>(null);

  const reviewsQuery = useQuery({
    queryKey: ["reviews", apiBase],
    queryFn: ({ signal }) => fetchReviews(apiBase, signal),
  });
  const currentDraft = (reviewsQuery.data ?? []).find((r) => r.week === currentWeek) ?? null;

  const saveMutation = useMutation({
    mutationFn: (input: PutWeeklyReviewInput) => saveReview(apiBase, currentWeek, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["reviews", apiBase] });
    },
  });

  const steps = buildReviewSteps(tasks);
  const currentStep = steps.find((s) => s.id === activeStep) ?? null;

  const handleSaveReflection = async (values: ReflectionValues) => {
    try {
      await saveMutation.mutateAsync(values);
      toast({ tone: "success", title: `Weekly review saved (${currentWeek})` });
    } catch (err) {
      toast({
        tone: "danger",
        title: "Could not save review",
        description: err instanceof Error ? err.message : "Request failed",
      });
    }
  };

  return (
    <div className="tasks-stack">
      <Disclosure
        defaultOpen
        title="Weekly Review"
        trailing={<Badge tone="accent">{currentWeek}</Badge>}
      >
        <div className="tasks-review-list">
          {steps.map((step) => (
            <div key={step.id} className="tasks-review-row">
              <button
                type="button"
                className="tasks-review-trigger"
                onClick={() => setActiveStep(step.id)}
              >
                <span>{step.label}</span>
                <span className="so-secondary" style={{ fontSize: "0.8rem" }}>
                  {step.detail}
                </span>
              </button>
              <Button
                variant="soft"
                className="tasks-icon-circle-btn"
                onClick={() => setActiveStep(step.id)}
                title={`Triage ${step.label}`}
                aria-label={`Triage ${step.label}`}
              >
                <ChevronIcon size={15} />
              </Button>
            </div>
          ))}
        </div>
      </Disclosure>

      {children}

      <Disclosure title="Reflection">
        <ReflectionForm
          idPrefix="current-review"
          initialWell={currentDraft?.wentWell ?? ""}
          initialWrong={currentDraft?.wentWrong ?? ""}
          initialImprove={currentDraft?.toImprove ?? ""}
          submitLabel={currentDraft ? "Update review" : "Save review"}
          onSave={handleSaveReflection}
          footerStart={
            <Link href="/past-reviews" className="so-btn so-btn-soft">
              Past reviews
              <ChevronIcon size={14} />
            </Link>
          }
        />
      </Disclosure>

      <ReviewTriageSheet
        open={Boolean(currentStep)}
        title={currentStep?.label ?? ""}
        tasks={currentStep?.items ?? []}
        apiBase={apiBase}
        board={board}
        onClose={() => setActiveStep(null)}
      />
    </div>
  );
}
