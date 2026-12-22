'use client';

import { useEffect, useState } from 'react';
import { Button } from '@super-os/ui';

function getSystemScheme(): 'light' | 'dark' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyScheme(stored: 'light' | 'dark' | null) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.setAttribute('content', stored ?? 'light dark');
  if (stored) {
    document.documentElement.dataset.theme = stored;
  } else {
    delete document.documentElement.dataset.theme;
  }
}

export function ThemeToggle() {
  const [effective, setEffective] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = () => {
      let stored: 'light' | 'dark' | null = null;
      try {
        const val = localStorage.getItem('super-os-theme');
        if (val === 'light' || val === 'dark') stored = val;
      } catch {
        // Ignore storage access errors.
      }
      applyScheme(stored);
      setEffective(stored ?? (media.matches ? 'dark' : 'light'));
    };

    sync();
    media.addEventListener('change', sync);
    window.addEventListener('storage', sync);
    return () => {
      media.removeEventListener('change', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggle = () => {
    const target: 'light' | 'dark' = effective === 'dark' ? 'light' : 'dark';
    const nextStored = target === getSystemScheme() ? null : target;
    try {
      if (nextStored) {
        localStorage.setItem('super-os-theme', nextStored);
      } else {
        localStorage.removeItem('super-os-theme');
      }
    } catch {
      // Ignore storage failures in restricted browsing contexts.
    }
    applyScheme(nextStored);
    setEffective(target);
  };

  return (
    <Button variant="soft" onClick={toggle} aria-label="Toggle color theme">
      {effective === 'dark' ? 'Light Mode' : 'OLED Dark'}
    </Button>
  );
}
