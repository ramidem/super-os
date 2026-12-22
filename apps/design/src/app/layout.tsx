import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Super OS Design System',
  description:
    'Apple-inspired design system synthesized from Super Finance and Super Task.',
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
      <body>{children}</body>
    </html>
  );
}
