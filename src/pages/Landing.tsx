import {
  Bus,
  Map as MapIcon,
  ShieldCheck,
  TrafficCone,
  Radio,
  LogIn,
  UserPlus,
  ArrowRight,
  Activity,
  Route,
  Gauge,
} from 'lucide-react';

interface Props {
  onLogin: () => void;
  onRegister: () => void;
  onExplore: () => void;
  stats: { buses: number; routes: number; stops: number; journeys: number; detections: number };
}

const FEATURES = [
  {
    icon: <MapIcon className="h-5 w-5" />,
    title: 'City-wide route discovery',
    body: 'Choose a city, pick an area, and see nearby stops with every bus route serving them - each city has its own network.',
  },
  {
    icon: <Bus className="h-5 w-5" />,
    title: 'Live simulated tracking',
    body: 'Multiple buses move independently along real route shapes, pause at stops, and resume - with ETAs that update continuously.',
  },
  {
    icon: <TrafficCone className="h-5 w-5" />,
    title: 'Traffic-aware delays',
    body: 'Green, yellow and red congestion zones slow buses down, raise arrival times and notify waiting passengers.',
  },
  {
    icon: <ShieldCheck className="h-5 w-5" />,
    title: 'Pedestrian detection',
    body: 'Six defined scenarios - from safe-zone waiting to road-crossing attempts - feed a live event panel with severity levels.',
  },
  {
    icon: <Radio className="h-5 w-5" />,
    title: 'Event-based driver alerts',
    body: 'Drivers get critical, warning and information alerts with recommended actions, plus acknowledge and resolve workflow.',
  },
  {
    icon: <Gauge className="h-5 w-5" />,
    title: 'ESP32 hardware panel',
    body: 'Sensor, LED, buzzer and LCD states mirror the physical prototype in simulation mode, wired into the detection engine.',
  },
];

export default function Landing({ onLogin, onRegister, onExplore, stats }: Props) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800/70">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-slate-950">
            <Bus className="h-5 w-5" />
          </div>
          <div className="mr-auto">
            <p className="text-lg font-bold leading-tight text-white">SafeStop</p>
            <p className="text-xs text-slate-400">Bus-Stop Dash Prevention System</p>
          </div>
          <button onClick={onLogin} className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800">
            <LogIn className="mr-1.5 inline h-4 w-4" /> Login
          </button>
          <button onClick={onRegister} className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-orange-400">
            <UserPlus className="mr-1.5 inline h-4 w-4" /> Sign Up
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="mb-4 inline-flex items-center rounded-full border border-orange-500/40 bg-orange-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-orange-300">
              Smart-city IoT demonstration
            </span>
            <h1 className="text-4xl font-black leading-tight text-white sm:text-5xl">
              End dangerous bus-stop dashes before they happen.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
              SafeStop tackles the root cause of road-crossing accidents at bus stops: the fear of
              missing the bus. Passengers see live arrival times so there is nothing to rush for,
              while pedestrian detection and driver alerts protect the crossing zone when someone
              still approaches the road.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button onClick={onExplore} className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-base font-bold text-slate-950 transition-colors hover:bg-orange-400">
                Get Started <ArrowRight className="h-4 w-4" />
              </button>
              <button onClick={onLogin} className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-6 py-3 text-base font-semibold text-slate-200 transition-colors hover:bg-slate-800">
                Login to dashboard
              </button>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              Demonstration platform. All routes, buses and sensor data are simulated - no live GPS or physical sensors.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <p className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-400">
              <Activity className="h-4 w-4 text-orange-400" /> Live system overview (simulated)
            </p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Routes in network', value: stats.routes, icon: <Route className="h-4 w-4 text-sky-300" /> },
                { label: 'Buses simulated', value: stats.buses, icon: <Bus className="h-4 w-4 text-orange-300" /> },
                { label: 'Bus stops mapped', value: stats.stops, icon: <MapIcon className="h-4 w-4 text-emerald-300" /> },
                { label: 'Journeys completed', value: stats.journeys, icon: <Gauge className="h-4 w-4 text-slate-300" /> },
                { label: 'Detection events', value: stats.detections, icon: <ShieldCheck className="h-4 w-4 text-red-300" /> },
                { label: 'Cities covered', value: 5, icon: <MapIcon className="h-4 w-4 text-orange-300" /> },
              ].map((s) => (
                <div key={s.label} className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="mb-1.5">{s.icon}</div>
                  <p className="font-mono text-2xl font-bold text-white">{s.value}</p>
                  <p className="text-xs text-slate-500">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-slate-800/70 bg-slate-900/40 py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-white">How SafeStop works</h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            The platform joins four layers into one loop: tracking keeps passengers informed,
            detection watches the crossing zone, alerts reach drivers in seconds, and the admin
            console watches the whole city.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-xl border border-slate-800 bg-slate-950/60 p-5 transition-colors hover:border-orange-500/40">
                <div className="mb-3 inline-flex rounded-lg bg-slate-800/80 p-2 text-orange-400">{f.icon}</div>
                <h3 className="mb-1.5 font-semibold text-white">{f.title}</h3>
                <p className="text-sm leading-relaxed text-slate-400">{f.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-xl border border-slate-800 bg-slate-950/60 p-6">
            <h3 className="mb-3 font-semibold text-white">Hardware and software, working together</h3>
            <div className="grid gap-4 text-sm text-slate-400 md:grid-cols-3">
              <div>
                <p className="mb-1 font-semibold text-orange-300">1. Sensors watch the zone</p>
                Two ESP32-connected ultrasonic sensors cover the curb side and the road side of the
                crossing zone at each stop.
              </div>
              <div>
                <p className="mb-1 font-semibold text-orange-300">2. Software classifies events</p>
                Readings become detection events with a severity level, a location, and a recommended
                action - in this demo, via the hardware simulation panel.
              </div>
              <div>
                <p className="mb-1 font-semibold text-orange-300">3. Drivers act in seconds</p>
                Critical events raise a prominent in-vehicle alert with audible tone; passengers see
                calm, reassuring guidance instead of running for the bus.
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-800/70 py-6 text-center text-xs text-slate-600">
        SafeStop - Bus-Stop Dash Prevention System - demonstration build with simulated transit data
      </footer>
    </div>
  );
}
