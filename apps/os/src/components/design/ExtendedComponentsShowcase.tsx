'use client';

import { useState } from 'react';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Disclosure,
  EmptyState,
  InputField,
  ListGroup,
  ListRow,
  Pill,
  ProgressBar,
  SelectField,
  Sheet,
  Skeleton,
  SparklesIcon,
  StatTile,
  TextAreaField,
  Toggle,
} from '@super-os/ui';

export function ExtendedComponentsShowcase() {
  const [darkAlerts, setDarkAlerts] = useState(true);
  const [autoSync, setAutoSync] = useState(false);
  const [focusLock, setFocusLock] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [driver, setDriver] = useState('firebase');

  return (
    <div className="design-grid">
      {/* Stat Tiles */}
      <section>
        <h2 className="so-heading-section">Stat Tiles &amp; Progress</h2>
        <div className="design-grid-3" style={{ marginBottom: '0.9rem' }}>
          <StatTile label="Monthly Burn" value="42,800" tone="move" badgeText="+4%" badgeTone="move" />
          <StatTile label="Savings Rate" value="28.4%" tone="exercise" badgeText="Goal" badgeTone="exercise" />
          <StatTile label="Active Tasks" value="12" tone="tint" badgeText="3 P0" badgeTone="accent" />
        </div>
        <Card className="stack-sm">
          <ProgressBar label="Q4 Savings Target" valueLabel="74%" percent={74} color="var(--so-exercise)" />
          <ProgressBar label="Design Library Coverage" valueLabel="90%" percent={90} color="var(--so-stand)" />
          <ProgressBar label="Credit Utilization" valueLabel="32%" percent={32} color="var(--so-warn)" />
        </Card>
      </section>

      {/* Alerts */}
      <section>
        <h2 className="so-heading-section">Alerts</h2>
        <div className="stack-sm">
          <Alert tone="info" title="Firebase driver active">
            Swap DATABASE_DRIVER in .env to switch adapters without changing services.
          </Alert>
          <Alert tone="success" title="All builds green">
            Nx build and typecheck passed across contracts, ui, api, and design.
          </Alert>
          <Alert tone="warn" title="Remote not configured">
            Local git commits are saved on main; add origin when ready to push.
          </Alert>
          <Alert tone="danger" title="Action required">
            Replace placeholder keys in .env before pointing to live Firestore.
          </Alert>
        </div>
      </section>

      {/* Form Controls & Toggles */}
      <section>
        <h2 className="so-heading-section">Form Fields &amp; Toggles</h2>
        <div className="design-grid-2">
          <Card className="stack-sm">
            <InputField
              id="demo-project"
              label="Project Name"
              defaultValue="super-os"
              hint="Shared across all Nx apps via @super-os/ui."
            />
            <SelectField
              id="demo-driver"
              label="Database Driver"
              value={driver}
              onChange={(e) => setDriver(e.target.value)}
              options={[
                { value: 'firebase', label: 'Firebase Firestore' },
                { value: 'memory', label: 'In-Memory Adapter' },
              ]}
            />
            <TextAreaField
              id="demo-note"
              label="Quick Note"
              placeholder="Write a short note..."
              hint={driver === 'memory' ? 'Memory mode resets data on restart.' : 'Persisted via Firestore.'}
            />
          </Card>

          <ListGroup>
            <ListRow
              leading={<Avatar label="A" tone="stand" />}
              title="Push Alerts"
              subtitle="Notify on important milestones"
              trailing={
                <Toggle
                  checked={darkAlerts}
                  onChange={setDarkAlerts}
                  label="Toggle push alerts"
                  tone="exercise"
                />
              }
            />
            <ListRow
              leading={<Avatar label="S" tone="accent" />}
              title="Auto Sync"
              subtitle="Sync local changes in background"
              trailing={
                <Toggle
                  checked={autoSync}
                  onChange={setAutoSync}
                  label="Toggle auto sync"
                  tone="accent"
                />
              }
            />
            <ListRow
              leading={<Avatar label="F" tone="purple" />}
              title="Focus Lock"
              subtitle="Keep only P0–P1 visible"
              trailing={
                <Toggle
                  checked={focusLock}
                  onChange={setFocusLock}
                  label="Toggle focus lock"
                  tone="stand"
                />
              }
            />
          </ListGroup>
        </div>
      </section>

      {/* Badges, Avatars, Disclosure, Sheet */}
      <section>
        <h2 className="so-heading-section">Avatars, Badges, Disclosure &amp; Sheet</h2>
        <div className="design-grid-2">
          <Card className="stack-sm">
            <div className="so-stat-label">Avatars</div>
            <div className="row-wrap">
              <Avatar label="G" size="sm" tone="accent" />
              <Avatar label="M" size="md" tone="stand" />
              <Avatar label="Q" size="lg" tone="purple" />
              <Avatar label="SF" size="md" tone="exercise" />
              <Avatar label="ST" size="md" tone="move" />
            </div>

            <div className="so-stat-label" style={{ marginTop: '0.4rem' }}>
              Counter Badges
            </div>
            <div className="row-wrap">
              <Badge tone="muted">4</Badge>
              <Badge tone="accent">12</Badge>
              <Badge tone="move">3</Badge>
              <Badge tone="exercise">99+</Badge>
              <Badge tone="stand">7</Badge>
            </div>

            <div className="so-stat-label" style={{ marginTop: '0.4rem' }}>
              Native Modal Sheet
            </div>
            <div className="row-wrap">
              <Button variant="accent" onClick={() => setSheetOpen(true)}>
                Open Sheet
              </Button>
              <Pill tone="muted">Uses native &lt;dialog&gt;</Pill>
            </div>
          </Card>

          <div className="stack-sm">
            <Disclosure title="How @super-os/ui stays shareable" trailing={<Badge tone="stand">Nx</Badge>} defaultOpen>
              Every component lives in <code>packages/ui</code> and consumes CSS variables from{' '}
              <code>tokens.css</code>. Any new Next.js app imports directly from <code>@super-os/ui</code>.
            </Disclosure>

            <Card className="stack-sm">
              <div className="so-stat-label">Skeleton Loading</div>
              <Skeleton width="60%" height="1.1rem" />
              <Skeleton width="100%" height="0.85rem" />
              <Skeleton width="82%" height="0.85rem" />
            </Card>
          </div>
        </div>
      </section>

      {/* Empty State */}
      <section>
        <h2 className="so-heading-section">Empty State</h2>
        <EmptyState
          icon={<SparklesIcon size={24} />}
          title="All caught up"
          description="No open items in this folder. Add a task or open the sheet to create a quick note."
          action={
            <Button variant="stand" onClick={() => setSheetOpen(true)}>
              New Item
            </Button>
          }
        />
      </section>

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Super OS Sheet"
        footer={
          <>
            <Button variant="soft" onClick={() => setSheetOpen(false)}>
              Cancel
            </Button>
            <Button variant="exercise" onClick={() => setSheetOpen(false)}>
              Confirm
            </Button>
          </>
        }
      >
        This accessible modal sheet uses the native HTML <code>&lt;dialog&gt;</code> element with a
        frosted backdrop blur, rounded Apple surfaces, and zero external dependencies.
      </Sheet>
    </div>
  );
}
