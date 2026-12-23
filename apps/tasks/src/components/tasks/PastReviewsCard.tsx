'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { PutWeeklyReviewInput, WeeklyReviewEntity } from '@super-os/contracts';
import {
  Alert,
  Badge,
  Button,
  Card,
  ChevronIcon,
  EmptyState,
  PlusIcon,
  SegmentedNav,
  Skeleton,
  SparklesIcon,
  useMutation,
  useQuery,
  useQueryClient,
  useToast,
} from '@super-os/ui';
import { fetchReviews, saveReview } from '../../lib/api/tasks';
import { AppShellHeader } from '../layout/AppShellHeader';
import { useSettings } from '../settings/SettingsProvider';
import { GtdTaskRow } from './GtdTaskRow';
import { buildGtdTabs, getCurrentIsoWeek, getInboxCount, type GtdTab } from './gtdFilters';
import { ReflectionForm, type ReflectionValues } from './ReflectionForm';
import type { GtdTask } from './staticTasks';
import { useTasks } from './useTasks';

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'
).replace(/\/$/, '');

export function ReviewsBoard() {
  const router = useRouter();
  const { toast } = useToast();
  const { apiBaseUrl } = useSettings();
  const apiBase = (apiBaseUrl.trim() || DEFAULT_API_BASE).replace(/\/$/, '');
  const queryClient = useQueryClient();
  const currentWeek = getCurrentIsoWeek();

  const { tasks } = useTasks(apiBase);
  const reviewsQuery = useQuery({
    queryKey: ['reviews', apiBase],
    queryFn: ({ signal }) => fetchReviews(apiBase, signal),
  });
  const reviews: WeeklyReviewEntity[] = reviewsQuery.data ?? [];

  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    [currentWeek]: true,
  });
  const [openTasksIds, setOpenTasksIds] = useState<Record<string, boolean>>({});

  const updateMutation = useMutation({
    mutationFn: ({ week, input }: { week: string; input: PutWeeklyReviewInput }) =>
      saveReview(apiBase, week, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['reviews', apiBase] });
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
      toast({ tone: 'success', title: `Updated ${week}` });
    } catch (err) {
      toast({
        tone: 'danger',
        title: 'Update failed',
        description: err instanceof Error ? err.message : 'Request failed',
      });
    }
  };

  const inboxCount = getInboxCount(tasks as GtdTask[]);
  const tabs = buildGtdTabs().map((item) =>
    item.value === 'inbox' && inboxCount > 0
      ? { ...item, badge: <span className="tasks-tab-count">{inboxCount}</span> }
      : item,
  );

  return (
    <main className="so-main">
      <AppShellHeader
        currentId="tasks"
        statusPill={`${reviews.length} reviews`}
        trailing={
          <Button
            variant="accent"
            onClick={() => router.push('/?tab=review')}
            aria-label="New weekly review"
            title="New weekly review"
          >
            <PlusIcon size={15} />
            Review
          </Button>
        }
      />

      <div className="tasks-tabs">
        <SegmentedNav
          options={tabs}
          value={'' as GtdTab}
          onChange={(nextTab) => router.push(`/?tab=${nextTab}`)}
          ariaLabel="GTD views"
        />
      </div>

      {reviewsQuery.error ? (
        <Alert tone="danger" role="alert">
          {reviewsQuery.error instanceof Error
            ? reviewsQuery.error.message
            : 'Unable to load reviews'}
        </Alert>
      ) : null}

      {reviewsQuery.isLoading ? (
        <div className="tasks-stack" aria-busy="true">
          <Skeleton height={88} />
          <Skeleton height={88} />
        </div>
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={<SparklesIcon size={24} />}
          title="No weekly reviews yet"
          description="Save your first weekly reflection from the Weekly Review tab."
        />
      ) : (
        <div className="tasks-stack">
          {reviews.map((entry) => {
            const isOpen = Boolean(openIds[entry.id]);
            const linked = (entry.linkedTasks ?? []) as GtdTask[];
            return (
              <Card key={entry.id} className="tasks-review-card">
                <button
                  type="button"
                  className="tasks-review-header-btn"
                  onClick={() => toggleOpen(entry.id)}
                  aria-expanded={isOpen}
                >
                  <div className="tasks-meta-icon">
                    <Badge tone="accent">{entry.week}</Badge>
                    <span className="so-secondary" style={{ fontSize: '0.82rem' }}>
                      {entry.savedAt}
                    </span>
                    {linked.length > 0 ? (
                      <Badge tone="muted">{linked.length} tasks</Badge>
                    ) : null}
                  </div>
                  <span className={`tasks-review-chevron ${isOpen ? 'is-open' : ''}`}>
                    <ChevronIcon size={16} />
                  </span>
                </button>

                {isOpen ? (
                  <div className="tasks-past-stack">
                    {linked.length > 0 ? (
                      <div className="tasks-linked-section">
                        <button
                          type="button"
                          className="tasks-inline-toggle"
                          onClick={() => toggleTasksOpen(entry.id)}
                          aria-expanded={Boolean(openTasksIds[entry.id])}
                        >
                          <span className="tasks-past-label">Linked tasks</span>
                          <Badge tone="muted">{linked.length}</Badge>
                          <span
                            className={`tasks-review-chevron ${openTasksIds[entry.id] ? 'is-open' : ''}`}
                          >
                            <ChevronIcon size={14} />
                          </span>
                        </button>
                        {openTasksIds[entry.id] ? (
                          <div className="tasks-stack">
                            {linked.map((t) => (
                              <GtdTaskRow key={t.id} task={t} readOnly />
                            ))}
                          </div>
                        ) : null}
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
                  </div>
                ) : null}
              </Card>
            );
          })}
        </div>
      )}
    </main>
  );
}
