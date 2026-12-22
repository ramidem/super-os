import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '../components/layout/Providers';

export const metadata: Metadata = {
  title: 'Super Ports',
  description: 'Service URL pinger with live status, latency, and configurable interval.',
};

const themeScript = `
(function() {
  try {
    var saved = localStorage.getItem('super-os-theme');
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.content = saved === 'light' || saved === 'dark' ? saved : 'light dark';
    if (saved === 'light' || saved === 'dark') {
      document.documentElement.dataset.theme = saved;
    } else {
      delete document.documentElement.dataset.theme;
    }
    var accent = 'green';
    var raw = localStorage.getItem('super-os-app-accents');
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed.ports === 'string') accent = parsed.ports;
    }
    document.documentElement.dataset.appAccent = accent;
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
