'use client';

import { useMemo, useState } from 'react';
import type { TaskAction } from '@super-os/contracts';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  PlusIcon,
  SegmentedNav,
  Skeleton,
  SparklesIcon,
  useToast,
} from '@super-os/ui';
import { AppShellHeader } from '../layout/AppShellHeader';
import { useSettings } from '../settings/SettingsProvider';
import { AddTaskSheet } from './AddTaskSheet';
import { DailyBriefHeader } from './DailyBriefHeader';
import {
  EMPTY_STATE_COPY,
  filterTasksByTab,
  getArchiveStatusMeta,
  getTaskSummaryCounts,
  TASKS_TABS,
  type TasksTab,
} from './taskFilters';
import { useTasks } from './useTasks';

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'
).replace(/\/$/, '');

export function TasksBoard() {
  const { toast } = useToast();
  const { apiBaseUrl } = useSettings();
  const apiBase = (apiBaseUrl.trim() || DEFAULT_API_BASE).replace(/\/$/, '');
  const [tab, setTab] = useState<TasksTab>('now');
  const [addOpen, setAddOpen] = useState(false);
  const { tasks, brief, focusItems, loading, error, addTask, actTask } =
    useTasks(apiBase);

  const visibleTasks = useMemo(
    () => filterTasksByTab(tasks, tab, focusItems),
    [tasks, tab, focusItems],
  );

  const summary = useMemo(() => getTaskSummaryCounts(tasks), [tasks]);

  const handleAct = async (id: string, action: TaskAction) => {
    try {
      await actTask({ id, action });
    } catch (err) {
      toast({
        tone: 'danger',
        title: 'Action failed',
        description:
          err instanceof Error ? err.message : 'Unable to update task',
      });
    }
  };

  const emptyCopy = EMPTY_STATE_COPY[tab];
  const activeLabel =
    TASKS_TABS.find((item) => item.value === tab)?.label.toLowerCase() ?? tab;

  return (
    <main className="so-main">
      <AppShellHeader
        currentId="tasks"
        statusPill={`${visibleTasks.length} ${activeLabel}`}
        trailing={
          <Button
            variant="accent"
            onClick={() => setAddOpen(true)}
            aria-label="Add task"
            title="Add task"
          >
            <PlusIcon size={15} />
            Add
          </Button>
        }
      />

      <DailyBriefHeader
        brief={brief}
        openCount={summary.open}
        doneTodayCount={summary.doneToday}
      />

      <div className="tasks-tabs">
        <SegmentedNav
          options={TASKS_TABS}
          value={tab}
          onChange={setTab}
          ariaLabel="Task views"
        />
      </div>

      {error ? (
        <Alert tone="danger" role="alert">
          {error}
        </Alert>
      ) : null}

      {loading ? (
        <div className="tasks-stack" aria-busy="true">
          <Skeleton height={88} />
          <Skeleton height={88} />
        </div>
      ) : visibleTasks.length === 0 ? (
        <EmptyState
          icon={<SparklesIcon size={24} />}
          title={emptyCopy.title}
          description={emptyCopy.description}
        />
      ) : (
        <div className="tasks-stack">
          {visibleTasks.map((task) => {
            const archiveMeta =
              tab === 'archive' ? getArchiveStatusMeta(task.status) : null;
            return (
              <Card key={task.id}>
                <div className="tasks-row-top">
                  <strong>{task.title}</strong>
                  <div className="tasks-row-badges">
                    {archiveMeta ? (
                      <Badge tone={archiveMeta.tone}>{archiveMeta.label}</Badge>
                    ) : null}
                    <Badge tone={task.priority === 'P0' ? 'move' : 'muted'}>
                      {task.priority}
                    </Badge>
                  </div>
                </div>
                {task.due || task.owner ? (
                  <div
                    className="so-secondary"
                    style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}
                  >
                    {[task.due ? `Due ${task.due}` : null, task.owner]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                ) : null}
                <div className="tasks-row-actions">
                  {task.status === 'open' ? (
                    <>
                      <Button
                        variant="soft"
                        onClick={() => void handleAct(task.id, 'done')}
                      >
                        Done
                      </Button>
                      <Button
                        variant="soft"
                        onClick={() => void handleAct(task.id, 'skip')}
                      >
                        Skip
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() => void handleAct(task.id, 'drop')}
                      >
                        Drop
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="soft"
                      onClick={() => void handleAct(task.id, 'reopen')}
                    >
                      Reopen
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <AddTaskSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={addTask}
      />
    </main>
  );
}
