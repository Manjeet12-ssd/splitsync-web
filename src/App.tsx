import { AppProviders } from './app/Providers';
import { AppShell } from './app/AppShell';

export default function App() {
  return (
    <AppProviders>
      <AppShell />
    </AppProviders>
  );
}
