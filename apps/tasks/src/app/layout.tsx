import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '../components/layout/Providers';

export const metadata: Metadata = {
  title: 'Super Tasks',
  description: 'Prioritized tasks and daily brief backed by Super OS API.',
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
    var accent = 'cyan';
    var raw = localStorage.getItem('super-os-app-accents');
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed.tasks === 'string') accent = parsed.tasks;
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
