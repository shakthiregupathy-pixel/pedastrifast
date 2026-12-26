import { SimProvider } from '@/sim/store';
import ShellRoot from '@/AppShell';

export default function App() {
  return (
    <SimProvider>
      <ShellRoot />
    </SimProvider>
  );
}
