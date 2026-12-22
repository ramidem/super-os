'use client';

import { useState } from 'react';
import {
  ActivityRings,
  BarRow,
  Button,
  Card,
  ChatBubble,
  CheckIcon,
  ChevronIcon,
  FolderIcon,
  Pill,
  PlusIcon,
  SegmentedNav,
} from '@super-os/ui';
import { ChartsShowcase } from './ChartsShowcase';
import { ExtendedComponentsShowcase } from './ExtendedComponentsShowcase';
import { ThemeToggle } from './ThemeToggle';

type TabId = 'overview' | 'colors' | 'components' | 'finance' | 'tasks';

const TABS: { value: TabId; label: string }[] = [
  { value: 'overview', label: 'Overview' },
  { value: 'colors', label: 'Colors' },
  { value: 'components', label: 'Components' },
  { value: 'finance', label: 'Finance' },
  { value: 'tasks', label: 'Tasks' },
];

const SURFACE_TOKENS = [
  { name: 'Canvas', token: '--so-bg', light: '#f2f2f7', dark: '#000000' },
  { name: 'Card', token: '--so-card', light: '#ffffff', dark: '#1c1c1e' },
  { name: 'Field', token: '--so-field', light: '#e5e5ea', dark: '#2c2c2e' },
  { name: 'Text Primary', token: '--so-text', light: '#1c1c1e', dark: '#f2f2f7' },
  { name: 'Text Secondary', token: '--so-text-secondary', light: '#6c6c70', dark: '#98989f' },
];

const ACCENT_TOKENS = [
  { name: 'Move (Critical)', token: '--so-move', note: 'Super Finance' },
  { name: 'Exercise (Positive)', token: '--so-exercise', note: 'Super Finance' },
  { name: 'Stand (Focus)', token: '--so-stand', note: 'Super Finance' },
  { name: 'Notes Accent', token: '--so-accent', note: 'Super Task' },
  { name: 'Warn (Soon)', token: '--so-warn', note: 'Super Finance' },
  { name: 'Purple (Avalanche)', token: '--so-purple', note: 'Super Finance' },
  { name: 'Danger', token: '--so-danger', note: 'Super Task' },
];

interface DemoTask {
  id: string;
  title: string;
  folder: string;
  priority: 'P0' | 'P1' | 'P2';
  instruction?: string;
  done: boolean;
}

const INITIAL_TASKS: DemoTask[] = [
  {
    id: 't1',
    title: 'Connect Firebase project credentials',
    folder: 'Engineering',
    priority: 'P1',
    instruction: 'Copy .env.example to .env and set DATABASE_DRIVER=firebase.',
    done: false,
  },
  {
    id: 't2',
    title: 'Review unified light & OLED dark tokens',
    folder: 'Design',
    priority: 'P2',
    done: true,
  },
  {
    id: 't3',
    title: 'Add remote origin for ramidem/super-os',
    folder: 'Engineering',
    priority: 'P0',
    instruction: 'git remote add origin <repo-url> && git push -u origin main',
    done: false,
  },
];

export function DesignShowcase() {
  const [tab, setTab] = useState<TabId>('overview');
  const [ringPreset, setRingPreset] = useState<'balanced' | 'closing' | 'stretch'>('balanced');
  const [tasks, setTasks] = useState<DemoTask[]>(INITIAL_TASKS);
  const [draft, setDraft] = useState('');

  const presets = {
    balanced: [
      { id: 'move', label: 'Budget', progress: 0.72, color: 'var(--so-move)', trackColor: 'var(--so-move-wash)' },
      { id: 'exercise', label: 'Saved', progress: 0.84, color: 'var(--so-exercise)', trackColor: 'var(--so-exercise-wash)' },
      { id: 'stand', label: 'Focus', progress: 0.62, color: 'var(--so-stand)', trackColor: 'var(--so-stand-wash)' },
    ],
    closing: [
      { id: 'move', label: 'Budget', progress: 0.96, color: 'var(--so-move)', trackColor: 'var(--so-move-wash)' },
      { id: 'exercise', label: 'Saved', progress: 1.0, color: 'var(--so-exercise)', trackColor: 'var(--so-exercise-wash)' },
      { id: 'stand', label: 'Focus', progress: 0.91, color: 'var(--so-stand)', trackColor: 'var(--so-stand-wash)' },
    ],
    stretch: [
      { id: 'move', label: 'Budget', progress: 0.42, color: 'var(--so-move)', trackColor: 'var(--so-move-wash)' },
      { id: 'exercise', label: 'Saved', progress: 0.55, color: 'var(--so-exercise)', trackColor: 'var(--so-exercise-wash)' },
      { id: 'stand', label: 'Focus', progress: 0.35, color: 'var(--so-stand)', trackColor: 'var(--so-stand-wash)' },
    ],
  };

  const activeRings = presets[ringPreset];

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    );
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    const title = draft.trim();
    if (!title) return;
    setTasks((prev) => [
      { id: `t-${Date.now()}`, title, folder: 'Inbox', priority: 'P2', done: false },
      ...prev,
    ]);
    setDraft('');
  };

  const folders = Array.from(new Set(tasks.map((t) => t.folder)));

  const showFinance = tab === 'overview' || tab === 'finance';
  const showColors = tab === 'overview' || tab === 'colors';
  const showComponents = tab === 'overview' || tab === 'components';
  const showTasks = tab === 'overview' || tab === 'tasks';

  return (
    <main className="so-main">
      <header className="design-header">
        <div>
          <h1 className="so-heading-lg">Super OS Design</h1>
          <p className="so-secondary" style={{ margin: '0.25rem 0 0' }}>
            Apple Fitness × Apple Notes system tokens synthesized from Super Finance and Super Task.
          </p>
        </div>
        <div className="row-wrap">
          <SegmentedNav options={TABS} value={tab} onChange={setTab} ariaLabel="Design sections" />
          <ThemeToggle />
        </div>
      </header>

      <div className="design-grid so-enter" key={tab}>
        {showFinance && (
          <section>
            <h2 className="so-heading-section">Hero &amp; Activity Rings (Super Finance DNA)</h2>
            <Card>
              <div className="so-hero-grid">
                <ActivityRings rings={activeRings} ariaLabel="Super OS summary activity rings" />
                <div className="stack-sm" style={{ width: '100%' }}>
                  <div className="so-stat-grid">
                    <div>
                      <div className="so-stat-label">Move / Budget</div>
                      <div className="so-stat-val so-c-move">
                        {Math.round(activeRings[0].progress * 100)}%
                      </div>
                    </div>
                    <div>
                      <div className="so-stat-label">Exercise / Savings</div>
                      <div className="so-stat-val so-c-exercise">
                        {Math.round(activeRings[1].progress * 100)}%
                      </div>
                    </div>
                    <div>
                      <div className="so-stat-label">Stand / Focus</div>
                      <div className="so-stat-val so-c-stand">
                        {Math.round(activeRings[2].progress * 100)}%
                      </div>
                    </div>
                    <div>
                      <div className="so-stat-label">Open Tasks</div>
                      <div className="so-stat-val so-c-tint">
                        {tasks.filter((t) => !t.done).length}
                      </div>
                    </div>
                  </div>
                  <div className="row-wrap" style={{ marginTop: '0.25rem' }}>
                    <Button
                      variant={ringPreset === 'stretch' ? 'move' : 'soft'}
                      onClick={() => setRingPreset('stretch')}
                    >
                      Early Day
                    </Button>
                    <Button
                      variant={ringPreset === 'balanced' ? 'stand' : 'soft'}
                      onClick={() => setRingPreset('balanced')}
                    >
                      Balanced
                    </Button>
                    <Button
                      variant={ringPreset === 'closing' ? 'exercise' : 'soft'}
                      onClick={() => setRingPreset('closing')}
                    >
                      Closing Rings
                    </Button>
                  </div>
                </div>
              </div>
            </Card>

            <Card style={{ marginTop: '1rem' }}>
              <div className="stack-sm">
                <BarRow label="Housing" valueLabel="38%" percent={38} color="var(--so-move)" />
                <BarRow label="Savings" valueLabel="26%" percent={26} color="var(--so-exercise)" />
                <BarRow label="Focus Apps" valueLabel="64%" percent={64} color="var(--so-stand)" />
                <BarRow label="Avalanche" valueLabel="52%" percent={52} color="var(--so-purple)" />
              </div>
            </Card>
          </section>
        )}

        {showColors && (
          <section>
            <h2 className="so-heading-section">Color Tokens</h2>
            <div className="design-grid-3" style={{ marginBottom: '0.75rem' }}>
              {SURFACE_TOKENS.map((item) => (
                <div className="swatch" key={item.token}>
                  <span
                    className="swatch-chip"
                    style={{ background: `var(${item.token})` }}
                  />
                  <div className="swatch-meta">
                    <span className="swatch-name">{item.name}</span>
                    <span className="swatch-token so-mono">{item.token}</span>
                    <span className="swatch-token so-mono">
                      {item.light} / {item.dark}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="design-grid-3">
              {ACCENT_TOKENS.map((item) => (
                <div className="swatch" key={item.token}>
                  <span
                    className="swatch-chip"
                    style={{ background: `var(${item.token})` }}
                  />
                  <div className="swatch-meta">
                    <span className="swatch-name">{item.name}</span>
                    <span className="swatch-token so-mono">{item.token}</span>
                    <span className="swatch-token">{item.note}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {showComponents && (
          <>
          <section>
            <h2 className="so-heading-section">Buttons, Pills &amp; Typography</h2>
            <div className="design-grid-2">
              <Card className="stack-sm">
                <div className="so-stat-label">Flat Pill Buttons</div>
                <div className="row-wrap">
                  <Button variant="accent">Accent</Button>
                  <Button variant="tint">Tint</Button>
                  <Button variant="exercise">Positive</Button>
                  <Button variant="move">Critical</Button>
                  <Button variant="stand">Focus</Button>
                  <Button variant="danger">Danger</Button>
                  <Button variant="soft">Soft</Button>
                </div>

                <div className="so-stat-label" style={{ marginTop: '0.5rem' }}>
                  Status Pills
                </div>
                <div className="row-wrap">
                  <Pill tone="move">Critical</Pill>
                  <Pill tone="warn">Due Soon</Pill>
                  <Pill tone="purple">Avalanche</Pill>
                  <Pill tone="stand">Normal</Pill>
                  <Pill tone="exercise">Paid</Pill>
                  <Pill tone="accent">P1 Focus</Pill>
                  <Pill tone="danger">Blocked</Pill>
                  <Pill tone="muted">Muted</Pill>
                </div>
              </Card>

              <Card className="stack-sm">
                <div className="so-stat-label">Typography &amp; Tabular Numerals</div>
                <div style={{ fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
                  SF Pro Display −0.02em
                </div>
                <div className="so-secondary">
                  Grouped borderless cards with inset hairlines, 18px finance cards, and 14px compact notes cards.
                </div>
                <div className="so-stat-grid" style={{ marginTop: '0.25rem' }}>
                  <div>
                    <div className="so-stat-label">Tabular Amount</div>
                    <div className="so-stat-val">1,248,500.00</div>
                  </div>
                  <div>
                    <div className="so-stat-label">Rounded Input</div>
                    <input
                      className="so-input"
                      placeholder="12px radius field"
                      aria-label="Example rounded input"
                    />
                  </div>
                </div>
              </Card>
            </div>
          </section>
          <ExtendedComponentsShowcase />
          <ChartsShowcase />
          </>
        )}

        {showTasks && (
          <section>
            <h2 className="so-heading-section">Notes, Folders &amp; Composer (Super Task DNA)</h2>
            <div className="stack-sm">
              <Card>
                <ChatBubble avatar="✨">
                  Unified API ready. Flip <code>DATABASE_DRIVER</code> between <code>firebase</code> and <code>memory</code> without touching services.
                </ChatBubble>
              </Card>

              <Card variant="flush-compact">
                {folders.map((folder) => {
                  const items = tasks.filter((t) => t.folder === folder);
                  return (
                    <details className="so-folder" open key={folder}>
                      <summary>
                        <FolderIcon />
                        <span style={{ flex: 1 }}>{folder}</span>
                        <span className="so-secondary">{items.length}</span>
                        <ChevronIcon />
                      </summary>
                      <div className="so-list">
                        {items.map((task) => (
                          <div className="so-list-item" key={task.id}>
                            <div className="so-task">
                              <button
                                type="button"
                                className="so-check"
                                data-checked={task.done}
                                onClick={() => toggleTask(task.id)}
                                aria-label={`Mark ${task.title} as ${task.done ? 'open' : 'done'}`}
                              >
                                <CheckIcon />
                              </button>
                              <div className="so-task-body">
                                <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                                  <span
                                    style={{
                                      fontWeight: 500,
                                      textDecoration: task.done ? 'line-through' : 'none',
                                      color: task.done ? 'var(--so-text-secondary)' : 'var(--so-text)',
                                    }}
                                  >
                                    {task.title}
                                  </span>
                                  <Pill
                                    tone={
                                      task.priority === 'P0'
                                        ? 'move'
                                        : task.priority === 'P1'
                                          ? 'accent'
                                          : 'muted'
                                    }
                                  >
                                    {task.priority}
                                  </Pill>
                                </div>
                                {task.instruction && (
                                  <div className="so-instruction">{task.instruction}</div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </details>
                  );
                })}
              </Card>

              <Card variant="compact">
                <form className="so-composer" onSubmit={addTask}>
                  <input
                    className="so-input so-input-notes"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Add a sample task to Inbox..."
                    aria-label="Add sample task"
                  />
                  <Button
                    type="submit"
                    variant="accent"
                    className="so-composer-send"
                    aria-label="Add task"
                  >
                    <PlusIcon />
                  </Button>
                </form>
              </Card>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
