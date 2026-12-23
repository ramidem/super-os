'use client';

import { useMemo, useState } from 'react';
import { Button, EmptyState, PlusIcon, Skeleton, SparklesIcon } from '@super-os/ui';
import { AppShellHeader } from '../layout/AppShellHeader';
import { useSettings } from '../settings/SettingsProvider';
import { AddTaskSheet } from './AddTaskSheet';
import { ContextFilterBar } from './ContextFilterBar';
import { GtdTabsBar } from './GtdTabsBar';
import { GtdTaskRow } from './GtdTaskRow';
import {
  GTD_EMPTY_COPY,
  VALID_GTD_TABS,
  extractContextTags,
  filterGtdTasks,
  type GtdTab,
} from './gtdFilters';
import { TasksLegend } from './TasksLegend';
import { useTaskBoardActions } from './useTaskBoardActions';
import { WeeklyReviewPanel } from './WeeklyReviewPanel';

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'
).replace(/\/$/, '');

function readInitialTab(): GtdTab {
  if (typeof window === 'undefined') return 'today';
  const param = new URLSearchParams(window.location.search).get('tab') as GtdTab | null;
  return param && VALID_GTD_TABS.has(param) ? param : 'today';
}

export function TasksBoard() {
  const { apiBaseUrl } = useSettings();
  const apiBase = (apiBaseUrl.trim() || DEFAULT_API_BASE).replace(/\/$/, '');
  const { tasks, loading, onAdd, onDone, onMigrate, onSchedule, onDrop, onReopen } =
    useTaskBoardActions(apiBase);

  const [tab, setTab] = useState<GtdTab>(readInitialTab);
  const [contextFilter, setContextFilter] = useState<string>('all');
  const [addOpen, setAddOpen] = useState(false);

  const contextTags = useMemo(() => extractContextTags(tasks), [tasks]);
  const visibleTasks = useMemo(
    () => filterGtdTasks(tasks, tab, contextFilter),
    [tasks, tab, contextFilter],
  );
  const emptyCopy = GTD_EMPTY_COPY[tab];

  return (
    <main className="so-main">
      <AppShellHeader
        currentId="tasks"
        statusPill={tab === 'review' ? 'weekly review' : `${visibleTasks.length} ${tab}`}
        trailing={
          <Button variant="accent" onClick={() => setAddOpen(true)} aria-label="Add task" title="Add task">
            <PlusIcon size={15} />
            Add
          </Button>
        }
      />

      <GtdTabsBar value={tab} tasks={tasks} onChange={setTab} />

      {tab !== 'review' ? (
        <ContextFilterBar tags={contextTags} value={contextFilter} onChange={setContextFilter} />
      ) : null}

      {loading ? (
        <div className="tasks-stack" aria-busy="true">
          <Skeleton height={64} />
          <Skeleton height={64} />
        </div>
      ) : tab === 'review' ? (
        <WeeklyReviewPanel
          tasks={tasks}
          onDone={onDone}
          onMigrate={onMigrate}
          onSchedule={onSchedule}
          onDrop={onDrop}
          onReopen={onReopen}
        />
      ) : visibleTasks.length === 0 ? (
        <EmptyState icon={<SparklesIcon size={24} />} title={emptyCopy.title} description={emptyCopy.description} />
      ) : (
        <div className="tasks-stack">
          {visibleTasks.map((task) => (
            <div key={task.id} style={tab === 'projects' && task.parentId ? { paddingLeft: 20 } : undefined}>
              <GtdTaskRow
                task={task}
                onDone={onDone}
                onMigrate={onMigrate}
                onSchedule={onSchedule}
                onDrop={onDrop}
                onReopen={onReopen}
              />
            </div>
          ))}
        </div>
      )}

      <TasksLegend />

      <AddTaskSheet open={addOpen} onClose={() => setAddOpen(false)} onAdd={onAdd} />
    </main>
  );
}
