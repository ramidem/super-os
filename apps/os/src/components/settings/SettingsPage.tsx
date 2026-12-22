'use client';

import {
  ActivityIcon,
  Card,
  CheckIcon,
  FolderIcon,
  InputField,
  SegmentedNav,
  SelectField,
  SparklesIcon,
  type SegmentedOption,
} from '@super-os/ui';
import { AppShellHeader } from '../layout/AppShellHeader';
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
  { id: 'os', label: 'Super OS', icon: <FolderIcon size={16} /> },
  { id: 'ports', label: 'Super Ports', icon: <ActivityIcon size={16} /> },
  { id: 'tasks', label: 'Super Tasks', icon: <CheckIcon size={16} /> },
  { id: 'design', label: 'Super Design', icon: <SparklesIcon size={16} /> },
];

const REFRESH_OPTIONS = [
  { value: '0', label: 'Manual only' },
  { value: '60', label: 'Every 1 min' },
  { value: '300', label: 'Every 5 mins' },
  { value: '600', label: 'Every 10 mins' },
  { value: '900', label: 'Every 15 mins' },
  { value: '1800', label: 'Every 30 mins' },
  { value: '3600', label: 'Every 60 mins' },
];

export function SettingsPage() {
  const {
    themeMode,
    setThemeMode,
    appAccents,
    setAppAccent,
    apiBaseUrl,
    setApiBaseUrl,
    mcpApiToken,
    setMcpApiToken,
    portsRefreshSec,
    setPortsRefreshSec,
  } = useSettings();

  return (
    <main className="so-main">
      <AppShellHeader currentId="settings" />

      <div className="settings-stack">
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

        <Card>
          <section
            className="settings-section"
            aria-labelledby="settings-ports-heading"
          >
            <h2 id="settings-ports-heading" className="settings-heading">
              Super Ports
            </h2>
            <SelectField
              label="Ping interval"
              options={REFRESH_OPTIONS}
              value={String(portsRefreshSec)}
              onChange={(e) => setPortsRefreshSec(Number(e.target.value))}
            />
          </section>
        </Card>

        <Card>
          <section
            className="settings-section"
            aria-labelledby="settings-api-heading"
          >
            <h2 id="settings-api-heading" className="settings-heading">
              API &amp; Keys (this browser)
            </h2>
            <div className="settings-fields">
              <InputField
                label="API Base URL override"
                type="url"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="http://localhost:4000/api"
                value={apiBaseUrl}
                onChange={(e) => setApiBaseUrl(e.target.value)}
                hint="Leave empty to use NEXT_PUBLIC_API_URL."
              />
              <InputField
                label="MCP Bearer Token"
                type="password"
                autoComplete="off"
                placeholder="Optional client token"
                value={mcpApiToken}
                onChange={(e) => setMcpApiToken(e.target.value)}
                hint="Stored only in this browser. Server secrets stay in .env."
              />
            </div>
          </section>
        </Card>
      </div>
    </main>
  );
}
