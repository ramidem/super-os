'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Button,
  CheckIcon,
  ChevronIcon,
  CloseIcon,
  EmptyState,
  Pill,
  PlusIcon,
  SegmentedNav,
  Skeleton,
  SparklesIcon,
  useToast,
} from '@super-os/ui';
import { AppShellHeader } from '../layout/AppShellHeader';
import { useSettings } from '../settings/SettingsProvider';
import { AddTaskSheet, type AddGtdTaskInput } from './AddTaskSheet';
import { GtdTaskRow } from './GtdTaskRow';
import { QuickCaptureBar } from './QuickCaptureBar';
import {
  GTD_EMPTY_COPY,
  buildGtdTabs,
  extractContextTags,
  filterGtdTasks,
  getInboxCount,
  parseQuickCapture,
  type GtdTab,
} from './gtdFilters';
import type { GtdTask } from './staticTasks';
import { toLocalIsoDate } from './taskFilters';
import { useTasks } from './useTasks';
import { WeeklyReviewPanel } from './WeeklyReviewPanel';

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'
).replace(/\/$/, '');

export function TasksBoard() {
  const { toast } = useToast();
  const { apiBaseUrl } = useSettings();
  const apiBase = (apiBaseUrl.trim() || DEFAULT_API_BASE).replace(/\/$/, '');
  const {
    tasks: rawTasks,
    loading,
    error,
    addTask,
    actTask,
    updateTask,
    migrateTask,
  } = useTasks(apiBase);
  const tasks = rawTasks as GtdTask[];
  const [tab, setTab] = useState<GtdTab>('today');
  const [contextFilter, setContextFilter] = useState<string>('all');
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get('tab');
    if (
      param === 'inbox' ||
      param === 'today' ||
      param === 'next' ||
      param === 'scheduled' ||
      param === 'waiting' ||
      param === 'projects' ||
      param === 'someday' ||
      param === 'archive' ||
      param === 'review'
    ) {
      setTab(param);
    }
  }, []);

  const inboxCount = useMemo(() => getInboxCount(tasks), [tasks]);
  const tabs = useMemo(
    () =>
      buildGtdTabs().map((item) =>
        item.value === 'inbox' && inboxCount > 0
          ? {
              ...item,
              badge: <span className="tasks-tab-count">{inboxCount}</span>,
            }
          : item,
      ),
    [inboxCount],
  );
  const contextTags = useMemo(() => extractContextTags(tasks), [tasks]);
  const visibleTasks = useMemo(
    () => filterGtdTasks(tasks, tab, contextFilter),
    [tasks, tab, contextFilter],
  );

  const handleAdd = async (input: AddGtdTaskInput) => {
    const created = await addTask({
      ...input,
      folder: input.folder ?? 'Inbox',
    });
    toast({
      tone: 'success',
      title: `Added to ${created.folder}`,
      description: created.title,
    });
  };

  const handleQuickCapture = async (raw: string) => {
    const parsed = parseQuickCapture(raw);
    try {
      const created = await addTask({
        title: parsed.title,
        entryType: parsed.entryType,
        folder: parsed.owner ? 'Waiting' : 'Inbox',
        tags: parsed.tags,
        owner: parsed.owner ?? null,
        due: parsed.due ?? null,
      });
      toast({
        tone: 'success',
        title: `Captured to ${created.folder}`,
        description: created.title,
      });
    } catch (err) {
      toast({
        tone: 'danger',
        title: 'Capture failed',
        description: err instanceof Error ? err.message : 'Unable to save task',
      });
    }
  };

  const handleDone = async (id: string) => {
    try {
      await actTask({ id, action: 'done' });
    } catch (err) {
      toast({
        tone: 'danger',
        title: 'Could not mark done',
        description: err instanceof Error ? err.message : 'Request failed',
      });
    }
  };

  const handleMigrate = async (id: string) => {
    try {
      await migrateTask({ id });
      toast({ title: 'Migrated forward' });
    } catch (err) {
      toast({
        tone: 'danger',
        title: 'Migration failed',
        description: err instanceof Error ? err.message : 'Request failed',
      });
    }
  };

  const handleSchedule = async (id: string) => {
    const todayIso = toLocalIsoDate(new Date());
    const target = tasks.find((t) => t.id === id);
    try {
      await updateTask({
        id,
        input: { folder: 'Scheduled', due: target?.due ?? todayIso },
      });
      toast({ title: 'Moved to Scheduled' });
    } catch (err) {
      toast({
        tone: 'danger',
        title: 'Schedule failed',
        description: err instanceof Error ? err.message : 'Request failed',
      });
    }
  };

  const handleDrop = async (id: string) => {
    try {
      await actTask({ id, action: 'drop' });
    } catch (err) {
      toast({
        tone: 'danger',
        title: 'Drop failed',
        description: err instanceof Error ? err.message : 'Request failed',
      });
    }
  };

  const handleReopen = async (id: string) => {
    try {
      await actTask({ id, action: 'reopen' });
    } catch (err) {
      toast({
        tone: 'danger',
        title: 'Reopen failed',
        description: err instanceof Error ? err.message : 'Request failed',
      });
    }
  };

  const emptyCopy = GTD_EMPTY_COPY[tab];

  return (
    <main className="so-main">
      <AppShellHeader
        currentId="tasks"
        statusPill={tab === 'review' ? 'weekly review' : `${visibleTasks.length} ${tab}`}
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

      <QuickCaptureBar onCapture={handleQuickCapture} />

      <div className="tasks-tabs">
        <SegmentedNav
          options={tabs}
          value={tab}
          onChange={setTab}
          ariaLabel="GTD views"
        />
      </div>

      {error ? (
        <Alert tone="danger" role="alert">
          {error}
        </Alert>
      ) : null}

      {tab !== 'review' ? (
        <div className="tasks-filters" aria-label="Context filters">
          <button
            type="button"
            className="tasks-filter-btn"
            onClick={() => setContextFilter('all')}
          >
            <Pill tone={contextFilter === 'all' ? 'accent' : 'muted'}>all</Pill>
          </button>
          {contextTags.map((tag) => (
            <button
              key={tag}
              type="button"
              className="tasks-filter-btn"
              onClick={() => setContextFilter(tag)}
            >
              <Pill tone={contextFilter === tag ? 'accent' : 'muted'}>@{tag}</Pill>
            </button>
          ))}
          <button
            type="button"
            className="tasks-filter-btn"
            onClick={() => setContextFilter('flagged')}
          >
            <Pill tone={contextFilter === 'flagged' ? 'accent' : 'muted'}>flagged</Pill>
          </button>
        </div>
      ) : null}

      {loading ? (
        <div className="tasks-stack" aria-busy="true">
          <Skeleton height={64} />
          <Skeleton height={64} />
        </div>
      ) : tab === 'review' ? (
        <WeeklyReviewPanel
          tasks={tasks}
          onDone={handleDone}
          onMigrate={handleMigrate}
          onSchedule={handleSchedule}
          onDrop={handleDrop}
          onReopen={handleReopen}
        />
      ) : visibleTasks.length === 0 ? (
        <EmptyState
          icon={<SparklesIcon size={24} />}
          title={emptyCopy.title}
          description={emptyCopy.description}
        />
      ) : (
        <div className="tasks-stack">
          {visibleTasks.map((task) => (
            <div
              key={task.id}
              style={tab === 'projects' && task.parentId ? { paddingLeft: 20 } : undefined}
            >
              <GtdTaskRow
                task={task}
                onDone={handleDone}
                onMigrate={handleMigrate}
                onSchedule={handleSchedule}
                onDrop={handleDrop}
                onReopen={handleReopen}
              />
            </div>
          ))}
        </div>
      )}

      <footer className="tasks-legend so-secondary">
        <span className="tasks-meta-icon">
          <span className="tasks-legend-circle"><CheckIcon size={13} /></span>
          task
        </span>
        <span className="tasks-meta-icon">
          <span className="tasks-legend-circle">
            <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
          </span>
          event
        </span>
        <span className="tasks-meta-icon">
          <span className="tasks-legend-circle">
            <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <path d="M14 2v6h6M8 13h8M8 17h5" />
            </svg>
          </span>
          note
        </span>
        <span className="tasks-meta-icon">
          <span className="tasks-legend-circle"><ChevronIcon size={14} /></span>
          migrate
        </span>
        <span className="tasks-meta-icon">
          <span className="tasks-legend-circle">
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          </span>
          schedule
        </span>
        <span className="tasks-meta-icon">
          <span className="tasks-legend-circle"><CloseIcon size={14} /></span>
          drop
        </span>
      </footer>

      <AddTaskSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={handleAdd}
      />
    </main>
  );
}
