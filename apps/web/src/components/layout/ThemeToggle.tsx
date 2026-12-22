'use client';

import { MoonIcon, SunIcon } from '@super-os/ui';
import { useSettings } from '../settings/SettingsProvider';

export function ThemeToggle() {
  const { effectiveTheme, toggleTheme } = useSettings();
  const isDark = effectiveTheme === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      className="so-icon-btn"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
    >
      {isDark ? <SunIcon size={18} /> : <MoonIcon size={18} />}
    </button>
  );
}
