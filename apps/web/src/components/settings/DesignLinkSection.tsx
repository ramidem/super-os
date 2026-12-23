'use client';

import Link from 'next/link';
import { Card, ChevronIcon, SparklesIcon } from '@super-os/ui';

export function DesignLinkSection() {
  return (
    <Link href="/design" className="hub-link">
      <Card>
        <div className="settings-app-row">
          <span className="settings-app-name">
            <span
              className="settings-app-icon"
              aria-hidden="true"
              style={{
                background: 'color-mix(in srgb, #af52de 18%, transparent)',
                color: '#af52de',
              }}
            >
              <SparklesIcon size={16} />
            </span>
            <span>
              <span style={{ display: 'block', fontWeight: 600 }}>
                Super Design
              </span>
              <span
                className="so-secondary"
                style={{ display: 'block', fontSize: '0.84rem' }}
              >
                Tokens, components, charts, icons, toasts, and forms.
              </span>
            </span>
          </span>
          <ChevronIcon size={18} />
        </div>
      </Card>
    </Link>
  );
}
