'use client';

import { Card, InputField } from '@super-os/ui';
import { useSettings } from './SettingsProvider';

export function ConnectionSettingsSection() {
  const { apiBaseUrl, setApiBaseUrl } = useSettings();

  return (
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
  );
}
