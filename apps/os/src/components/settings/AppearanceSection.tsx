'use client';

import type React from 'react';
import {
  ActivityIcon,
  Card,
  CheckIcon,
  LayoutGridIcon,
  SegmentedNav,
  SparklesIcon,
  type SegmentedOption,
} from '@super-os/ui';
import {
  ACCENT_OPTIONS,
  useSettings,
  type AppId,
  type ThemeMode,
} from './SettingsProvider';

const THEME_OPTIONS: SegmentedOption<ThemeMode>[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

const APP_META: Array<{ id: AppId; label: string; icon: React.ReactNode }> = [
  { id: 'os', label: 'Super OS', icon: <LayoutGridIcon size={16} /> },
  { id: 'ports', label: 'Super Ports', icon: <ActivityIcon size={16} /> },
  { id: 'tasks', label: 'Super Tasks', icon: <CheckIcon size={16} /> },
  { id: 'design', label: 'Super Design', icon: <SparklesIcon size={16} /> },
];

export function AppearanceSection() {
  const { themeMode, setThemeMode, appAccents, setAppAccent } = useSettings();

  return (
    <>
      <Card>
        <section
          className="settings-section"
          aria-labelledby="settings-theme-heading"
        >
          <h2 id="settings-theme-heading" className="settings-heading">
            Appearance
          </h2>
          <SegmentedNav
            options={THEME_OPTIONS}
            value={themeMode}
            onChange={setThemeMode}
            ariaLabel="Color scheme"
          />
        </section>
      </Card>

      <Card>
        <section
          className="settings-section"
          aria-labelledby="settings-colors-heading"
        >
          <h2 id="settings-colors-heading" className="settings-heading">
            App Color Themes
          </h2>
          <div className="settings-app-colors">
            {APP_META.map((app) => {
              const selected = appAccents[app.id];
              const swatch =
                ACCENT_OPTIONS.find((o) => o.id === selected)?.swatch ??
                '#ffcc00';
              return (
                <div key={app.id} className="settings-app-row">
                  <span className="settings-app-name">
                    <span
                      className="settings-app-icon"
                      aria-hidden="true"
                      style={{
                        background: `color-mix(in srgb, ${swatch} 18%, transparent)`,
                        color: swatch,
                      }}
                    >
                      {app.icon}
                    </span>
                    {app.label}
                  </span>
                  <div
                    className="settings-swatches"
                    role="radiogroup"
                    aria-label={`${app.label} color theme`}
                  >
                    {ACCENT_OPTIONS.map((opt) => {
                      const active = selected === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          aria-label={opt.label}
                          title={opt.label}
                          className={`settings-swatch${active ? ' is-selected' : ''}`}
                          style={{ background: opt.swatch }}
                          onClick={() => setAppAccent(app.id, opt.id)}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </Card>
    </>
  );
}
