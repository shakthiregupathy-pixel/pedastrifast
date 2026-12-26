import { useEffect, useMemo, useState } from 'react';
import {
  Bus,
  Bell,
  BellRing,
  Check,
  CheckCheck,
  Siren,
  MapPin,
  Gauge,
  AlertTriangle,
  Info,
  ArrowRight,
  Navigation,
} from 'lucide-react';
import { useSim } from '@/sim/store';
import { playAlertTone } from '@/sim/audio';
import { formatTime } from '@/sim/format';
import type { AlertSeverity, DriverAlert } from '@/sim/types';

const SEV_STYLE: Record<AlertSeverity, { border: string; badge: string; label: string }> = {
  critical: { border: 'border-red-500/60 bg-red-950/30', badge: 'bg-red-500/20 text-red-300 border-red-500/50', label: 'Critical' },
  warning: { border: 'border-yellow-500/50 bg-yellow-950/20', badge: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50', label: 'Warning' },
  info: { border: 'border-sky-500/40 bg-sky-950/20', badge: 'bg-sky-500/20 text-sky-300 border-sky-500/40', label: 'Information' },
};

function AlertCard({
  alert,
  onAck,
  onResolve,
}: {
  alert: DriverAlert;
  onAck: () => void;
  onResolve: () => void;
}) {
  const s = SEV_STYLE[alert.severity];
  return (
    <div className={`rounded-xl border p-4 ${s.border} ${alert.status === 'resolved' ? 'opacity-50' : ''}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          {alert.severity === 'critical' ? (
            <Siren className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
          ) : alert.severity === 'warning' ? (
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-yellow-400" />
          ) : (
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
          )}
          <div>
            <p className="font-bold text-white">{alert.title}</p>
            <p className="mt-0.5 text-sm text-slate-300">{alert.description}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${s.badge}`}>{s.label}</span>
          <span
            className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              alert.status === 'active'
                ? 'border-orange-500/50 bg-orange-500/15 text-orange-300'
                : alert.status === 'acknowledged'
                  ? 'border-sky-500/50 bg-sky-500/15 text-sky-300'
                  : 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
            }`}
          >
            {alert.status}
          </span>
        </div>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {alert.location}</span>
        <span className="flex items-center gap-1"><Gauge className="h-3 w-3" /> Action: {alert.action}</span>
        <span className="font-mono">{formatTime(alert.timestamp)}</span>
      </div>
      {alert.status !== 'resolved' && (
        <div className="mt-3 flex gap-2">
          <button
            onClick={onAck}
            disabled={alert.status === 'acknowledged'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/50 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-300 transition-colors hover:bg-sky-500/20 disabled:opacity-40"
          >
            <Check className="h-3.5 w-3.5" /> {alert.status === 'acknowledged' ? 'Acknowledged' : 'Acknowledge'}
          </button>
          <button
            onClick={onResolve}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20"
          >
            <CheckCheck className="h-3.5 w-3.5" /> Resolve
          </button>
        </div>
      )}
    </div>
  );
}

export function DriverDashboard() {
  const sim = useSim();
  const { city, buses, paths } = sim;
  const [ackFlash, setAckFlash] = useState(false);

  const route = city.routes[0];
  const path = paths.get(route.id);
  const myBuses = buses.filter((b) => b.routeId === route.id);
  const myBus = myBuses[0] ?? buses[0];

  const activeAlerts = sim.alerts.filter((a) => a.status === 'active');
  const ackAlerts = sim.alerts.filter((a) => a.status === 'acknowledged');
  const history = sim.alerts.filter((a) => a.status === 'resolved');
  const criticalActive = activeAlerts.filter((a) => a.severity === 'critical');

  useEffect(() => {
    if (!sim.audioEnabled) return;
    if (criticalActive.length > 0) {
      playAlertTone('critical');
      setAckFlash(true);
      const t = window.setTimeout(() => setAckFlash(false), 1200);
      return () => window.clearTimeout(t);
    }
  }, [sim.audioPulse, sim.audioEnabled]); // eslint-disable-line react-hooks/exhaustive-deps

  const upcoming = useMemo(() => {
    if (!myBus || !path) return [];
    const np = sim.busNextPrev(myBus);
    return path.stops.slice(np.nextIdx, Math.min(np.nextIdx + 3, path.stops.length));
  }, [myBus, path, sim]);

  if (!myBus || !path) return null;

  const np = sim.busNextPrev(myBus);
  const progress = Math.round((myBus.positionKm / path.totalKm) * 100);

  return (
    <div className="space-y-5">
      {criticalActive.length > 0 && (
        <div className={`rounded-xl border-4 border-red-500 bg-red-950/70 p-5 text-center transition-opacity ${ackFlash ? 'animate-pulse' : ''}`} role="alert">
          <p className="text-2xl font-black uppercase tracking-wide text-red-300">Critical alert - immediate action required</p>
          <p className="mt-1 text-sm text-red-200">{criticalActive[0].description}</p>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 lg:col-span-1">
          <h3 className="mb-3 flex items-center gap-2 font-bold text-white"><Bus className="h-4 w-4 text-orange-400" /> Assigned vehicle</h3>
          <div className="space-y-2 text-sm">
            <Row label="Bus" value={`${myBus.label} (${route.busNumber})`} />
            <Row label="Route" value={route.name} />
            <Row label="From - To" value={`${route.start} - ${route.destination}`} />
            <Row label="Status" value={myBus.status === 'moving' ? 'Moving' : myBus.status === 'at_stop' ? 'At stop' : 'Turnaround'} />
            <Row label="Speed limit now" value={(() => {
              const t = sim.busEtaToStop(myBus, np.next.id).trafficLevel;
              return t === 'red' ? 'Reduced (heavy traffic)' : t === 'yellow' ? 'Reduced (moderate)' : 'Normal';
            })()} />
            <Row label="Occupancy" value={`${myBus.occupancy}/${myBus.capacity}`} />
          </div>
          <div className="mt-3">
            <div className="mb-1 flex justify-between text-xs text-slate-400"><span>Route progress</span><span>{progress}%</span></div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
              <div className="h-full rounded-full bg-orange-500 transition-all duration-700" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 lg:col-span-1">
          <h3 className="mb-3 flex items-center gap-2 font-bold text-white"><Navigation className="h-4 w-4 text-orange-400" /> Upcoming stops</h3>
          <ol className="space-y-3">
            {upcoming.map((s, i) => {
              const eta = sim.busEtaToStop(myBus, s.id);
              return (
                <li key={s.id} className="flex items-center justify-between rounded-lg bg-slate-950/60 px-3 py-2">
                  <div>
                    <p className="text-sm font-semibold text-white">{i === 0 ? <ArrowRight className="mr-1 inline h-3.5 w-3.5 text-orange-400" /> : null}{s.name}</p>
                    <p className="text-xs text-slate-500">Stop {np.nextIdx + i + 1} of {path.stops.length}</p>
                  </div>
                  <span className="font-mono text-xs text-slate-300">{isFinite(eta.seconds) ? `${Math.round(eta.seconds / 60)} min` : 'last'}</span>
                </li>
              );
            })}
          </ol>
          <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 text-xs text-slate-400">
            Traffic now: {(() => {
              const t = sim.busEtaToStop(myBus, np.next.id).trafficLevel;
              return <span className={t === 'red' ? 'text-red-300' : t === 'yellow' ? 'text-yellow-300' : 'text-emerald-300'}>{t === 'red' ? 'Heavy congestion ahead' : t === 'yellow' ? 'Moderate congestion ahead' : 'Roads clear'}</span>;
            })()}
          </div>
          <button
            onClick={() => sim.triggerEmergency(`Bus ${myBus.label} - ${route.name}`)}
            className="mt-3 w-full rounded-lg border border-red-500/60 bg-red-600/20 px-3 py-2 text-sm font-bold text-red-300 transition-colors hover:bg-red-600/30"
          >
            <Siren className="mr-1.5 inline h-4 w-4" /> Raise emergency alert
          </button>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 lg:col-span-1">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-bold text-white"><BellRing className="h-4 w-4 text-orange-400" /> Alerts</h3>
            <div className="flex items-center gap-2">
              <button onClick={sim.toggleAudio} className={`rounded border px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${sim.audioEnabled ? 'border-emerald-500/50 text-emerald-300' : 'border-slate-600 text-slate-400'}`}>
                Sound {sim.audioEnabled ? 'on' : 'off'}
              </button>
              <button onClick={sim.ackAll} disabled={activeAlerts.length === 0} className="rounded border border-sky-500/50 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-sky-300 disabled:opacity-40">
                Ack all
              </button>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between rounded-lg bg-slate-950/60 px-3 py-2"><span className="text-slate-300">Active</span><span className="font-bold text-orange-300">{activeAlerts.length}</span></div>
            <div className="flex justify-between rounded-lg bg-slate-950/60 px-3 py-2"><span className="text-slate-300">Acknowledged</span><span className="font-bold text-sky-300">{ackAlerts.length}</span></div>
            <div className="flex justify-between rounded-lg bg-slate-950/60 px-3 py-2"><span className="text-slate-300">Resolved</span><span className="font-bold text-emerald-300">{history.length}</span></div>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Alerts arrive from passenger detection events, traffic simulation and emergency triggers. Acknowledge to mark
            them seen, resolve to close them.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
        <h3 className="mb-3 flex items-center gap-2 font-bold text-white"><Bell className="h-4 w-4 text-orange-400" /> Active alerts queue</h3>
        {activeAlerts.length === 0 && ackAlerts.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-700 px-3 py-6 text-center text-sm text-slate-500">
            No active alerts. Simulate detection or traffic events to generate alerts.
          </p>
        ) : (
          <div className="space-y-3">
            {[...activeAlerts, ...ackAlerts].map((a) => (
              <AlertCard key={a.id} alert={a} onAck={() => sim.alertAction(a.id, 'ack')} onResolve={() => sim.alertAction(a.id, 'resolve')} />
            ))}
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <h3 className="mb-3 flex items-center gap-2 font-bold text-white"><CheckCheck className="h-4 w-4 text-emerald-400" /> Resolved alert history</h3>
          <div className="space-y-2">
            {history.slice(0, 8).map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-lg bg-slate-950/50 px-3 py-2 text-sm">
                <span className="text-slate-400">{a.title}</span>
                <span className="font-mono text-xs text-slate-600">{formatTime(a.timestamp)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-slate-950/60 px-3 py-2">
      <span className="text-slate-400">{label}</span>
      <span className="font-semibold text-white">{value}</span>
    </div>
  );
}
