'use client';

import { useEffect, useState } from 'react';
import { Button } from '@super-os/ui';

export function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const current =
      document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    setTheme(current);
  }, []);

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('super-os-theme', next);
    } catch {
      // Ignore storage failures in restricted browsing contexts.
    }
    setTheme(next);
  };

  return (
    <Button variant="soft" onClick={toggle} aria-label="Toggle color theme">
      {theme === 'dark' ? 'Light Mode' : 'OLED Dark'}
    </Button>
  );
}
