import { useEffect, useState } from 'react';
import {
  Bus,
  LogOut,
  Pause,
  Play,
  RotateCcw,
  Siren,
  ShieldCheck,
  LayoutDashboard,
  User,
  Cpu,
} from 'lucide-react';
import { useSim } from '@/sim/store';
import { saveSession, clearSession, loadSession } from '@/auth/auth';
import Landing from '@/pages/Landing';
import AuthPage from '@/pages/AuthPage';
import { PassengerDashboard } from '@/components/PassengerDashboard';
import { DriverDashboard } from '@/components/DriverDashboard';
import { AdminDashboard } from '@/components/AdminDashboard';
import { HardwarePanel } from '@/components/HardwarePanel';
import type { Role } from '@/sim/types';

type View = 'landing' | 'auth' | 'app';

const TABS: Record<Role, { id: string; label: string; icon: React.ReactNode }[]> = {
  passenger: [
    { id: 'dashboard', label: 'Passenger', icon: <Bus className="h-4 w-4" /> },
    { id: 'hardware', label: 'Hardware', icon: <Cpu className="h-4 w-4" /> },
  ],
  driver: [
    { id: 'dashboard', label: 'Driver Console', icon: <Siren className="h-4 w-4" /> },
    { id: 'hardware', label: 'Hardware', icon: <Cpu className="h-4 w-4" /> },
  ],
  admin: [
    { id: 'dashboard', label: 'Admin Analytics', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'hardware', label: 'Hardware', icon: <Cpu className="h-4 w-4" /> },
  ],
};

function Shell() {
  const sim = useSim();
  const [view, setView] = useState<View>(() => (sim.session ? 'app' : 'landing'));
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [tab, setTab] = useState('dashboard');

  // restore a persisted session on first load
  useEffect(() => {
    if (!sim.session) {
      const s = loadSession();
      if (s) sim.login(s);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const landingStats = {
    buses: sim.city.routes.reduce((n, r) => n + busesForRoute(sim, r.id), 0),
    routes: sim.city.routes.length,
    stops: sim.city.stops.length,
    journeys: sim.stats.journeysCompleted,
    detections: sim.stats.detectionsTotal,
  };

  if (view === 'landing') {
    return (
      <Landing
        stats={landingStats}
        onLogin={() => { setAuthMode('login'); setView('auth'); }}
        onRegister={() => { setAuthMode('register'); setView('auth'); }}
        onExplore={() => { setView(sim.session ? 'app' : 'auth'); if (!sim.session) setAuthMode('login'); }}
      />
    );
  }

  if (view === 'auth' || !sim.session) {
    return (
      <AuthPage
        mode={authMode}
        onAuthed={(user) => {
          sim.login(user);
          saveSession(user);
          setView('app');
          setTab('dashboard');
        }}
        onBack={() => setView('landing')}
        onSwitch={(m) => setAuthMode(m)}
      />
    );
  }

  const session = sim.session;
  const tabs = TABS[session.role];
  const alertCount = sim.alerts.filter((a) => a.status !== 'resolved').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 text-slate-950">
              <Siren className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="text-base font-bold leading-tight text-white">SafeStop</p>
              <p className="text-[10px] uppercase tracking-widest text-slate-500">Bus-Stop Dash Prevention</p>
            </div>
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300">
              <User className="h-3.5 w-3.5" /> {session.name}
              <span className="rounded bg-slate-800 px-1.5 text-[10px] font-bold uppercase tracking-wider text-orange-300">{session.role}</span>
            </span>
            <button
              onClick={sim.running ? sim.pause : sim.start}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                sim.running ? 'bg-yellow-500/20 text-yellow-300 hover:bg-yellow-500/30' : 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
              }`}
            >
              {sim.running ? <><Pause className="h-3.5 w-3.5" /> Pause simulation</> : <><Play className="h-3.5 w-3.5" /> Start simulation</>}
            </button>
            <button onClick={sim.reset} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800">
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
            <button
              onClick={() => { clearSession(); sim.logout(); setView('landing'); }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>

        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                tab === t.id ? 'bg-orange-500 text-slate-950' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              {t.icon}
              {t.label}
              {t.id === 'dashboard' && session.role === 'driver' && alertCount > 0 && (
                <span className="ml-1 rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">{alertCount}</span>
              )}
              {t.id === 'dashboard' && session.role === 'admin' && sim.alerts.some((a) => a.status === 'active' && a.severity === 'critical') && (
                <span className="h-2 w-2 animate-ping rounded-full bg-red-500" />
              )}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-slate-700 bg-slate-900/50 px-4 py-2.5 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4 shrink-0 text-orange-400" />
          Demonstration platform: cities, routes, bus positions, sensors and traffic are simulated demo data - not verified live transit information.
        </div>

        {tab === 'hardware' ? (
          <HardwarePanel />
        ) : session.role === 'passenger' ? (
          <PassengerDashboard />
        ) : session.role === 'driver' ? (
          <DriverDashboard />
        ) : (
          <AdminDashboard />
        )}
      </main>

      <footer className="border-t border-slate-800 py-5 text-center text-xs text-slate-600">
        SafeStop - Bus-Stop Dash Prevention System - smart mobility demonstration build
      </footer>
    </div>
  );
}

function busesForRoute(sim: ReturnType<typeof useSim>, routeId: string): number {
  return sim.buses.filter((b) => b.routeId === routeId).length;
}

export default function ShellRoot() {
  return <Shell />;
}
