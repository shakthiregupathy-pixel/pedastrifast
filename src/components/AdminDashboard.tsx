import { useMemo } from 'react';
import {
  LayoutDashboard,
  Bus,
  Route,
  MapPin,
  Users,
  ShieldAlert,
  Siren,
  TrafficCone,
  CheckCheck,
  Activity,
} from 'lucide-react';
import { useSim } from '@/sim/store';
import { formatTime } from '@/sim/format';

function Tile({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string | number; accent: string }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
      <div className={`mb-2 inline-flex rounded-lg p-2 ${accent}`}>{icon}</div>
      <p className="font-mono text-2xl font-bold text-white">{value}</p>
      <p className="text-[10px] uppercase tracking-wider text-slate-500">{label}</p>
    </div>
  );
}

function Bar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="mb-2">
      <div className="mb-1 flex justify-between text-xs text-slate-400"><span>{label}</span><span className="font-mono text-slate-200">{value}</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

export function AdminDashboard() {
  const sim = useSim();
  const { city, buses, paths, zones } = sim;

  const activeAlerts = sim.alerts.filter((a) => a.status !== 'resolved');
  const openEvents = sim.events.filter((e) => e.status === 'open');
  const moving = buses.filter((b) => b.status === 'moving').length;
  const avgOccupancy = buses.length ? Math.round((buses.reduce((n, b) => n + b.occupancy / b.capacity, 0) / buses.length) * 100) : 0;

  const trafficSplit = useMemo(() => {
    const counts = { green: 0, yellow: 0, red: 0 };
    buses.forEach((b) => {
      const zone = zones.find((z) => z.routeId === b.routeId && b.positionKm >= z.fromKm - 0.05 && b.positionKm <= z.toKm + 0.05);
      if (!zone) counts.green++;
      else if (zone.level === 'yellow') counts.yellow++;
      else counts.red++;
    });
    return counts;
  }, [buses, zones]);

  const maxHistory = Math.max(1, ...sim.history.map((h) => h.moving + h.atStop));
  const recentHistory = sim.history.slice(-24);
  const detour = sim.detours[0];

  return (
    <div className="space-y-5">
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
        <Tile icon={<Bus className="h-4 w-4 text-orange-300" />} label={`Buses active (${city.name})`} value={`${moving}/${buses.length}`} accent="bg-orange-500/15" />
        <Tile icon={<Route className="h-4 w-4 text-sky-300" />} label="Routes" value={city.routes.length} accent="bg-sky-500/15" />
        <Tile icon={<MapPin className="h-4 w-4 text-emerald-300" />} label="Bus stops" value={city.stops.length} accent="bg-emerald-500/15" />
        <Tile icon={<Users className="h-4 w-4 text-orange-300" />} label="Avg occupancy" value={`${avgOccupancy}%`} accent="bg-orange-500/15" />
        <Tile icon={<CheckCheck className="h-4 w-4 text-emerald-300" />} label="Journeys completed" value={sim.stats.journeysCompleted} accent="bg-emerald-500/15" />
        <Tile icon={<ShieldAlert className="h-4 w-4 text-red-300" />} label="Detection events" value={sim.stats.detectionsTotal} accent="bg-red-500/15" />
        <Tile icon={<Siren className="h-4 w-4 text-red-300" />} label="Active driver alerts" value={activeAlerts.length} accent="bg-red-500/15" />
        <Tile icon={<TrafficCone className="h-4 w-4 text-yellow-300" />} label="Traffic incidents" value={sim.stats.trafficIncidents} accent="bg-yellow-500/15" />
        <Tile icon={<Activity className="h-4 w-4 text-sky-300" />} label="Open detections" value={openEvents.length} accent="bg-sky-500/15" />
        <Tile icon={<Bus className="h-4 w-4 text-slate-300" />} label="Boardings (sim)" value={sim.stats.boardings} accent="bg-slate-500/15" />
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <h3 className="mb-4 flex items-center gap-2 font-bold text-white"><Activity className="h-4 w-4 text-orange-400" /> Bus activity (last ticks)</h3>
          {recentHistory.length < 2 ? (
            <p className="rounded-lg border border-dashed border-slate-700 px-3 py-6 text-center text-sm text-slate-500">
              Start the simulation to see live bus activity charts.
            </p>
          ) : (
            <div className="flex h-32 items-end gap-1.5">
              {recentHistory.map((h) => {
                const total = h.moving + h.atStop;
                return (
                  <div key={h.t} className="flex-1" title={`${h.moving} moving, ${h.atStop} stopped`}>
                    <div className="flex h-28 flex-col justify-end gap-0.5">
                      <div className="rounded-t bg-sky-400" style={{ height: `${(h.moving / maxHistory) * 100}%` }} />
                      <div className="rounded-b bg-orange-400" style={{ height: `${(h.atStop / maxHistory) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <div className="mt-3 flex gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded bg-sky-400" /> Moving</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded bg-orange-400" /> At stop</span>
          </div>
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <h3 className="mb-4 flex items-center gap-2 font-bold text-white"><TrafficCone className="h-4 w-4 text-yellow-400" /> Traffic conditions</h3>
          <Bar label="Buses in clear traffic" value={trafficSplit.green} max={buses.length} color="#34d399" />
          <Bar label="Buses in moderate congestion" value={trafficSplit.yellow} max={buses.length} color="#eab308" />
          <Bar label="Buses in heavy congestion" value={trafficSplit.red} max={buses.length} color="#ef4444" />
          <div className="mt-4 space-y-2">
            {zones.length === 0 ? (
              <p className="text-xs text-slate-500">No traffic zones active. Use the traffic simulator below to create one.</p>
            ) : (
              zones.map((z) => (
                <div key={z.id} className="flex items-center justify-between rounded-lg bg-slate-950/60 px-3 py-2 text-xs">
                  <span className="text-slate-300">{z.label}</span>
                  <span className={`font-bold uppercase ${z.level === 'blockage' ? 'text-red-400' : z.level === 'red' ? 'text-red-300' : 'text-yellow-300'}`}>{z.level}</span>
                </div>
              ))
            )}
            {detour && (
              <div className="rounded-lg border border-yellow-500/40 bg-yellow-500/10 px-3 py-2 text-xs text-yellow-200">
                Blockage detour active: +{detour.extraKm.toFixed(1)} km, +{detour.extraMin} min via alternate route.
              </div>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <h3 className="mb-4 flex items-center gap-2 font-bold text-white"><Siren className="h-4 w-4 text-red-400" /> Traffic & alert simulator (admin)</h3>
          <div className="space-y-3">
            {city.routes.map((r) => (
              <div key={r.id} className="rounded-lg border border-slate-800 bg-slate-950/50 p-3">
                <p className="mb-2 text-sm font-semibold text-white">
                  <span className="mr-2 rounded px-1.5 py-0.5 text-xs" style={{ backgroundColor: `${r.color}22`, color: r.color }}>{r.busNumber}</span>
                  {r.name}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {r.stopIds.slice(0, -1).map((sid, i) => {
                    const a = sim.city.stops.find((s) => s.id === sid);
                    const b = sim.city.stops.find((s) => s.id === r.stopIds[i + 1]);
                    if (!a || !b) return null;
                    return (
                      <div key={`${r.id}-${i}`} className="flex flex-col gap-1">
                        <button
                          onClick={() => sim.setCongestion({ routeId: r.id, segIdx: i, level: 'yellow' })}
                          className="rounded border border-yellow-500/40 px-1.5 py-0.5 text-[10px] font-bold text-yellow-300 hover:bg-yellow-500/10"
                          title={`Moderate congestion between ${a.name} and ${b.name}`}
                        >
                          mod {i + 1}
                        </button>
                        <button
                          onClick={() => sim.setCongestion({ routeId: r.id, segIdx: i, level: 'red' })}
                          className="rounded border border-red-500/40 px-1.5 py-0.5 text-[10px] font-bold text-red-300 hover:bg-red-500/10"
                          title={`Heavy congestion between ${a.name} and ${b.name}`}
                        >
                          heavy
                        </button>
                        <button
                          onClick={() => sim.setCongestion({ routeId: r.id, segIdx: i, level: 'blockage' })}
                          className="rounded border border-red-700/60 px-1.5 py-0.5 text-[10px] font-bold text-red-200 hover:bg-red-700/20"
                          title={`Road blockage between ${a.name} and ${b.name}`}
                        >
                          block
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
            {zones.length > 0 && (
              <button onClick={() => sim.clearTraffic()} className="w-full rounded-lg border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800">
                Clear all traffic events
              </button>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <h3 className="mb-4 flex items-center gap-2 font-bold text-white"><ShieldAlert className="h-4 w-4 text-orange-400" /> Recent passenger events</h3>
          {sim.events.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-700 px-3 py-6 text-center text-sm text-slate-500">
              No passenger events yet. Trigger detections from the Hardware panel.
            </p>
          ) : (
            <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {sim.events.slice(0, 10).map((e) => (
                <li key={e.id} className="rounded-lg bg-slate-950/60 px-3 py-2 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-200">{e.label}</span>
                    <span className={`shrink-0 rounded px-1.5 text-[10px] font-bold uppercase ${e.severity === 'critical' ? 'bg-red-500/20 text-red-300' : e.severity === 'caution' ? 'bg-yellow-500/20 text-yellow-300' : 'bg-emerald-500/20 text-emerald-300'}`}>{e.severity}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{e.location} - {formatTime(e.timestamp)} - {e.source}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
