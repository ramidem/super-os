'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { PutWeeklyReviewInput } from '@super-os/contracts';
import {
  Badge,
  Button,
  Card,
  CheckIcon,
  ChevronIcon,
  ProgressBar,
  useMutation,
  useQuery,
  useQueryClient,
  useToast,
} from '@super-os/ui';
import { fetchReviews, saveReview } from '../../lib/api/tasks';
import { useSettings } from '../settings/SettingsProvider';
import { getCurrentIsoWeek } from './gtdFilters';
import { ReflectionForm, type ReflectionValues } from './ReflectionForm';
import { ReviewTriageSheet } from './ReviewTriageSheet';
import type { GtdTask } from './staticTasks';

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'
).replace(/\/$/, '');

type ReviewStepId = 'inbox' | 'waiting' | 'migrated' | 'focus';

export function WeeklyReviewPanel({
  tasks,
  onDone,
  onMigrate,
  onSchedule,
  onDrop,
  onReopen,
}: {
  tasks: GtdTask[];
  onDone: (id: string) => void;
  onMigrate: (id: string) => void;
  onSchedule: (id: string) => void;
  onDrop: (id: string) => void;
  onReopen: (id: string) => void;
}) {
  const { toast } = useToast();
  const { apiBaseUrl } = useSettings();
  const apiBase = (apiBaseUrl.trim() || DEFAULT_API_BASE).replace(/\/$/, '');
  const queryClient = useQueryClient();
  const currentWeek = getCurrentIsoWeek();
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [activeStep, setActiveStep] = useState<ReviewStepId | null>(null);

  const reviewsQuery = useQuery({
    queryKey: ['reviews', apiBase],
    queryFn: ({ signal }) => fetchReviews(apiBase, signal),
  });
  const currentDraft =
    (reviewsQuery.data ?? []).find((r) => r.week === currentWeek) ?? null;

  const saveMutation = useMutation({
    mutationFn: (input: PutWeeklyReviewInput) =>
      saveReview(apiBase, currentWeek, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['reviews', apiBase] });
    },
  });

  const openTasks = tasks.filter((t) => t.status === 'open');
  const inboxTasks = openTasks.filter(
    (t) => (t.folder ?? 'Inbox').toLowerCase() === 'inbox',
  );
  const waitingTasks = openTasks.filter(
    (t) => (t.folder ?? '').toLowerCase() === 'waiting' || Boolean(t.owner),
  );
  const migratedTasks = openTasks.filter((t) => (t.moved ?? 0) > 0);
  const flaggedTasks = openTasks.filter((t) => Boolean(t.flagged));

  const steps: {
    id: ReviewStepId;
    label: string;
    detail: string;
    items: GtdTask[];
    done: boolean;
  }[] = [
    {
      id: 'inbox',
      label: 'Get Inbox to zero',
      detail: `${inboxTasks.length} open in Inbox`,
      items: inboxTasks,
      done: inboxTasks.length === 0 || Boolean(checked.inbox),
    },
    {
      id: 'waiting',
      label: 'Follow up on Waiting For',
      detail: `${waitingTasks.length} delegated`,
      items: waitingTasks,
      done: Boolean(checked.waiting),
    },
    {
      id: 'migrated',
      label: 'Review migrated items',
      detail: `${migratedTasks.length} moved before`,
      items: migratedTasks,
      done: Boolean(checked.migrated),
    },
    {
      id: 'focus',
      label: 'Set next week focus',
      detail: `${flaggedTasks.length} flagged`,
      items: flaggedTasks,
      done: Boolean(checked.focus),
    },
  ];

  const doneCount = steps.filter((s) => s.done).length;
  const percent = (doneCount / steps.length) * 100;
  const currentStep = steps.find((s) => s.id === activeStep) ?? null;

  const handleSaveReflection = async (values: ReflectionValues) => {
    try {
      await saveMutation.mutateAsync(values);
      toast({ tone: 'success', title: `Weekly review saved (${currentWeek})` });
    } catch (err) {
      toast({
        tone: 'danger',
        title: 'Could not save review',
        description: err instanceof Error ? err.message : 'Request failed',
      });
    }
  };

  return (
    <div className="tasks-stack">
      <Card className="tasks-review-card">
        <div className="tasks-row-top">
          <div className="tasks-meta-icon">
            <strong>Weekly Review</strong>
            <Badge tone="accent">{currentWeek}</Badge>
          </div>
          <div className="tasks-meta-icon">
            <Link href="/reviews" className="tasks-gtd-link so-secondary" style={{ fontSize: '0.82rem' }}>
              Past reviews
            </Link>
            <Badge tone="muted">{doneCount}/{steps.length}</Badge>
          </div>
        </div>
        <ProgressBar percent={percent} color="var(--so-accent)" />
        <div className="tasks-review-list">
          {steps.map((step) => (
            <div key={step.id} className="tasks-review-row">
              <button
                type="button"
                className={`tasks-check-btn ${step.done ? 'tasks-check-done' : ''}`}
                onClick={() =>
                  setChecked((prev) => ({ ...prev, [step.id]: !prev[step.id] }))
                }
                aria-label={`Toggle ${step.label}`}
                aria-pressed={step.done}
              >
                <CheckIcon size={14} />
              </button>
              <button
                type="button"
                className="tasks-review-trigger"
                onClick={() => setActiveStep(step.id)}
              >
                <span className={step.done ? 'tasks-done-title' : undefined}>
                  {step.label}
                </span>
                <span className="so-secondary" style={{ fontSize: '0.8rem' }}>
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

        <ReflectionForm
          idPrefix="current-review"
          initialWell={currentDraft?.wentWell ?? ''}
          initialWrong={currentDraft?.wentWrong ?? ''}
          initialImprove={currentDraft?.toImprove ?? ''}
          submitLabel={currentDraft ? 'Update review' : 'Save review'}
          onSave={handleSaveReflection}
        />
      </Card>

      <ReviewTriageSheet
        open={Boolean(currentStep)}
        title={currentStep?.label ?? ''}
        tasks={currentStep?.items ?? []}
        onClose={() => setActiveStep(null)}
        onDone={onDone}
        onMigrate={onMigrate}
        onSchedule={onSchedule}
        onDrop={onDrop}
        onReopen={onReopen}
      />
    </div>
  );
}
