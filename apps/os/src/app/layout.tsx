import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '../components/layout/Providers';

export const metadata: Metadata = {
  title: 'Super OS',
  description:
    'Unified Super OS web app — design system, service monitoring, and tools.',
  icons: {
    apple: [{ url: '/icon-180.png', sizes: '180x180', type: 'image/png' }],
  },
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
    var p = location.pathname || '/';
    var app = p.indexOf('/ports') === 0 ? 'ports' : p.indexOf('/design') === 0 ? 'design' : 'os';
    var defaults = { os: 'yellow', ports: 'green', tasks: 'cyan', design: 'purple' };
    var accents = defaults;
    var raw = localStorage.getItem('super-os-app-accents');
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') accents = Object.assign({}, defaults, parsed);
    }
    document.documentElement.dataset.appAccent = accents[app] || defaults[app];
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
