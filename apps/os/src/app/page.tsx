import { AppShellHeader } from '../components/layout/AppShellHeader';
import { HomeHub } from '../components/layout/HomeHub';

export default function HomePage() {
  return (
    <main className="so-main">
      <AppShellHeader currentId="os" statusPill="2 apps" />
      <HomeHub />
    </main>
  );
}
