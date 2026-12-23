'use client';

import { Card, InputField, SelectField } from '@super-os/ui';
import { useSettings } from './SettingsProvider';

const REFRESH_OPTIONS = [
  { value: '0', label: 'Manual only' },
  { value: '60', label: 'Every 1 min' },
  { value: '300', label: 'Every 5 mins' },
  { value: '600', label: 'Every 10 mins' },
  { value: '900', label: 'Every 15 mins' },
  { value: '1800', label: 'Every 30 mins' },
  { value: '3600', label: 'Every 60 mins' },
];

export function ConnectionSettingsSection() {
  const { apiBaseUrl, setApiBaseUrl, portsRefreshSec, setPortsRefreshSec } =
    useSettings();

  return (
    <>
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
            API (this browser)
          </h2>
          <div className="settings-fields">
            <InputField
              label="API Base URL override"
              type="url"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="http://localhost:5554/api"
              value={apiBaseUrl}
              onChange={(e) => setApiBaseUrl(e.target.value)}
              hint="Leave empty to use NEXT_PUBLIC_API_URL."
            />
          </div>
        </section>
      </Card>
    </>
  );
}
