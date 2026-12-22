'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { PortEntity } from '@super-os/contracts';
import {
  ActivityIcon,
  ArrowUpIcon,
  Badge,
  Button,
  Card,
  MoreIcon,
  PencilIcon,
  TrashIcon,
} from '@super-os/ui';

function statusBadge(status: PortEntity['lastStatus']) {
  if (status === 'up') return { tone: 'exercise' as const, label: 'Up' };
  if (status === 'down') return { tone: 'move' as const, label: 'Down' };
  return { tone: 'muted' as const, label: 'Pending' };
}

export function formatInterval(sec: number): string {
  if (sec <= 0) return 'manual ping';
  if (sec % 60 === 0) {
    const mins = sec / 60;
    return `pings every ${mins} min${mins === 1 ? '' : 's'}`;
  }
  return `pings every ${sec}s`;
}

export function PortCard({
  port,
  pinging,
  onPing,
  onEdit,
  onDelete,
}: {
  port: PortEntity;
  pinging: boolean;
  onPing: (id: string) => void;
  onEdit: (port: PortEntity) => void;
  onDelete: (port: PortEntity) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuWrapRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (e.target instanceof Node && !menuWrapRef.current?.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const badge = statusBadge(port.lastStatus);
  const metaParts: string[] = [];
  if (typeof port.lastStatusCode === 'number') metaParts.push(`HTTP ${port.lastStatusCode}`);
  if (typeof port.lastLatencyMs === 'number') metaParts.push(`${port.lastLatencyMs} ms`);
  if (port.lastCheckedAt) {
    metaParts.push(
      new Date(port.lastCheckedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    );
  }

  return (
    <Card>
      <div className="ports-route-top">
        <span className="ports-route-name">{port.name}</span>
        <Badge tone={badge.tone} aria-label={badge.label} title={badge.label}>
          {port.lastStatus === 'up' ? <ArrowUpIcon size={13} /> : badge.label}
        </Badge>
      </div>
      <a
        className="ports-route-url"
        href={port.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        {port.url}
      </a>
      <div className="ports-route-meta">
        <span>{metaParts.length > 0 ? metaParts.join(' · ') : 'Not pinged yet'}</span>

        <div className="ports-row-actions ports-row-actions-desktop">
          <Button variant="soft" onClick={() => onPing(port.id)} disabled={pinging} aria-busy={pinging}>
            {pinging ? 'Pinging…' : 'Ping'}
          </Button>
          <Button variant="soft" onClick={() => onEdit(port)} aria-label={`Edit ${port.name}`} title="Edit">
            <PencilIcon size={15} />
          </Button>
          <Button variant="danger" onClick={() => onDelete(port)} aria-label={`Remove ${port.name}`} title="Remove">
            <TrashIcon size={15} />
          </Button>
        </div>

        <div ref={menuWrapRef} className="ports-row-actions-mobile">
          <Button
            variant="soft"
            aria-label={`Actions for ${port.name}`}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-haspopup="menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <MoreIcon size={16} />
          </Button>
          {menuOpen ? (
            <div id={menuId} className="ports-menu" role="menu">
              <button
                type="button"
                role="menuitem"
                className="ports-menu-item"
                disabled={pinging}
                onClick={() => {
                  setMenuOpen(false);
                  onPing(port.id);
                }}
              >
                <ActivityIcon size={14} />
                {pinging ? 'Pinging…' : 'Ping'}
              </button>
              <button
                type="button"
                role="menuitem"
                className="ports-menu-item"
                onClick={() => {
                  setMenuOpen(false);
                  onEdit(port);
                }}
              >
                <PencilIcon size={14} />
                Edit
              </button>
              <button
                type="button"
                role="menuitem"
                className="ports-menu-item is-danger"
                onClick={() => {
                  setMenuOpen(false);
                  onDelete(port);
                }}
              >
                <TrashIcon size={14} />
                Delete
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
