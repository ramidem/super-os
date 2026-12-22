'use client';

import { useState } from 'react';
import {
  Button,
  Card,
  ChatBubble,
  CheckIcon,
  ChevronIcon,
  FolderIcon,
  Pill,
  PlusIcon,
  SparklesIcon,
} from '@super-os/ui';
import type { DemoTask } from './designTokens';

export function TasksShowcaseSection({
  tasks,
  onToggle,
  onAdd,
}: {
  tasks: DemoTask[];
  onToggle: (id: string) => void;
  onAdd: (title: string) => void;
}) {
  const [draft, setDraft] = useState('');
  const folders = Array.from(new Set(tasks.map((t) => t.folder)));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const title = draft.trim();
    if (!title) return;
    onAdd(title);
    setDraft('');
  };

  return (
          <section>
            <h2 className="so-heading-section">Notes, Folders &amp; Composer (Super Task DNA)</h2>
            <div className="stack-sm">
              <Card>
                <ChatBubble avatar={<SparklesIcon size={16} />}>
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
                                onClick={() => onToggle(task.id)}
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
                <form className="so-composer" onSubmit={handleSubmit}>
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
  );
}
