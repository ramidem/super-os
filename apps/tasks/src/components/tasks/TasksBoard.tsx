'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { TaskAction, TaskEntity } from '@super-os/contracts';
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
import {
  EMPTY_STATE_COPY,
  filterTasksByTab,
  getArchiveStatusMeta,
  TASKS_TABS,
  type TasksTab,
} from './taskFilters';
import {
  actOnTask,
  createTask,
  fetchBriefFocus,
  fetchTasks,
} from './tasksApi';

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'
).replace(/\/$/, '');

export function TasksBoard() {
  const { toast } = useToast();
  const { apiBaseUrl } = useSettings();
  const apiBase = (apiBaseUrl.trim() || DEFAULT_API_BASE).replace(/\/$/, '');
  const [tab, setTab] = useState<TasksTab>('now');
  const [tasks, setTasks] = useState<TaskEntity[]>([]);
  const [focusItems, setFocusItems] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const [list, focus] = await Promise.all([
          fetchTasks(apiBase, 'all', signal),
          fetchBriefFocus(apiBase, signal),
        ]);
        setTasks(list);
        setFocusItems(focus);
        setError(null);
      } catch (err) {
        if (signal?.aborted) return;
        setError(err instanceof Error ? err.message : 'Unable to reach API');
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [apiBase],
  );

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      fetchTasks(apiBase, 'all', controller.signal),
      fetchBriefFocus(apiBase, controller.signal),
    ])
      .then(([list, focus]) => {
        setTasks(list);
        setFocusItems(focus);
        setError(null);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Unable to reach API');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [apiBase]);

  const visibleTasks = useMemo(
    () => filterTasksByTab(tasks, tab, focusItems),
    [tasks, tab, focusItems],
  );

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    try {
      await createTask(apiBase, { title: trimmed });
      setTitle('');
      await load();
    } catch (err) {
      toast({
        tone: 'danger',
        title: 'Add failed',
        description: err instanceof Error ? err.message : 'Could not add task',
      });
    }
  };

  const handleAct = async (id: string, action: TaskAction) => {
    try {
      await actOnTask(apiBase, id, action);
      await load();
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
      />

      <form className="tasks-form" onSubmit={(e) => void handleAdd(e)}>
        <input
          className="so-input"
          type="text"
          placeholder="Add a task..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="New task title"
        />
        <Button variant="accent" type="submit" disabled={!title.trim()}>
          <PlusIcon size={15} />
          Add
        </Button>
      </form>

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
    </main>
  );
}
