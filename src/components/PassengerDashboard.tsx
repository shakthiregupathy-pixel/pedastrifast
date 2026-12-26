import { useMemo, useState } from 'react';
import {
  Bus,
  MapPin,
  Map as MapIcon,
  Navigation,
  Route,
  Search,
  Users,
  AlertTriangle,
  ChevronRight,
} from 'lucide-react';
import CityMap from './CityMap';
import { useSim } from '@/sim/store';
import { getStop, routesServingStop, distanceKm } from '@/data/cities';
import { positionOnPath } from '@/sim/engine';
import { formatEta, formatTime } from '@/sim/format';
import type { CityRoute } from '@/data/cities';
import type { Bus as SimBus } from '@/sim/types';

const trafficBadge = {
  green: { tone: 'text-emerald-300 border-emerald-500/40 bg-emerald-500/10', label: 'Low traffic' },
  yellow: { tone: 'text-yellow-300 border-yellow-500/40 bg-yellow-500/10', label: 'Moderate traffic' },
  red: { tone: 'text-red-300 border-red-500/40 bg-red-500/10', label: 'Heavy traffic' },
} as const;

function fmtWalk(m: number): string {
  if (m < 30) return 'At this stop';
  return `${m} m walk`;
}

interface PlannerOption {
  bus: SimBus;
  route: CityRoute;
  boardStopId: string;
  destStopId: string;
  intermediate: number;
  walkMeters: number;
  etaSeconds: number;
  delayMin: number;
  trafficLevel: 'green' | 'yellow' | 'red';
}

export function PassengerDashboard() {
  const sim = useSim();
  const { city, buses, paths, zones, detours } = sim;
  const [areaId, setAreaId] = useState<string>(city.areas[0]?.id ?? '');
  const [selectedStopId, setSelectedStopId] = useState<string | null>(null);
  const [plannerFrom, setPlannerFrom] = useState<string>('');
  const [plannerTo, setPlannerTo] = useState<string>('');
  const [selectedBusId, setSelectedBusId] = useState<string | null>(null);
  const [followedRouteId, setFollowedRouteId] = useState<string | null>(null);
  const [routeFilter, setRouteFilter] = useState<string | null>(null);

  const areaStops = useMemo(() => city.stops.filter((s) => s.area === areaId), [city, areaId]);
  const stop = selectedStopId ? getStop(city, selectedStopId) : undefined;
  const servingRoutes = selectedStopId ? routesServingStop(city, selectedStopId) : [];
  const visibleRoutes = routeFilter ? city.routes.filter((r) => r.id === routeFilter) : followedRouteId ? city.routes.filter((r) => r.id === followedRouteId) : city.routes;
  const visibleBuses = buses.filter((b) => visibleRoutes.some((r) => r.id === b.routeId));
  const selectedBus = buses.find((b) => b.id === selectedBusId) ?? null;

  const plannerOptions = useMemo<PlannerOption[]>(() => {
    if (!plannerFrom || !plannerTo) return [];
    const opts: PlannerOption[] = [];
    for (const route of city.routes) {
      const bi = route.stopIds.indexOf(plannerFrom);
      const ti = route.stopIds.indexOf(plannerTo);
      if (bi < 0 || ti < 0 || bi >= ti) continue;
      const candidates = buses.filter((b) => b.routeId === route.id);
      const path = paths.get(route.id);
      if (!path) continue;
      for (const bus of candidates) {
        const { seconds, trafficLevel, delayMin } = sim.busEtaToStop(bus, plannerFrom);
        if (!isFinite(seconds)) continue;
        opts.push({
          bus,
          route,
          boardStopId: plannerFrom,
          destStopId: plannerTo,
          intermediate: ti - bi - 1,
          walkMeters: 0,
          etaSeconds: seconds,
          delayMin,
          trafficLevel,
        });
      }
    }
    return opts.sort((a, b) => a.etaSeconds - b.etaSeconds).slice(0, 6);
  }, [plannerFrom, plannerTo, city.routes, buses, paths, sim]);

  const journeyProgress = useMemo(() => {
    if (!selectedBus) return null;
    const path = paths.get(selectedBus.routeId);
    if (!path) return null;
    return {
      pct: Math.round((selectedBus.positionKm / path.totalKm) * 100),
      pos: positionOnPath(path, selectedBus.positionKm).latlng,
    };
  }, [selectedBus, paths]);

  const safetyNotices = useMemo(() => sim.events.slice(0, 4), [sim.events]);
  const areaObj = city.areas.find((a) => a.id === areaId);

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <MapPin className="h-5 w-5 text-orange-400" />
          <h2 className="text-lg font-bold text-white">City & area selection</h2>
          <span className="rounded border border-dashed border-slate-600 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-slate-500">Simulated data</span>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">City</label>
            <select
              value={city.id}
              onChange={(e) => { sim.setCity(e.target.value); setSelectedStopId(null); setPlannerFrom(''); setPlannerTo(''); setRouteFilter(null); setFollowedRouteId(null); setSelectedBusId(null); }}
              className="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2.5 text-sm text-white outline-none focus:border-orange-400"
            >
              {sim.allCities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Area</label>
            <select
              value={areaId}
              onChange={(e) => { setAreaId(e.target.value); setSelectedStopId(null); }}
              className="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2.5 text-sm text-white outline-none focus:border-orange-400"
            >
              {city.areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
          <div className="flex items-end">
            <div className="w-full rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-300">
              <span className="text-slate-400">Area stops:</span> <span className="font-semibold text-white">{areaStops.length}</span>
              <span className="mx-2 text-slate-600">|</span>
              <span className="text-slate-400">Routes in {city.name}:</span> <span className="font-semibold text-white">{city.routes.length}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-5">
        <section className="lg:col-span-2 space-y-5">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
            <h3 className="mb-3 flex items-center gap-2 font-bold text-white"><Navigation className="h-4 w-4 text-orange-400" /> Nearby bus stops - {areaObj?.name}</h3>
            <div className="space-y-2">
              {areaStops.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedStopId(s.id === selectedStopId ? null : s.id)}
                  className={`w-full rounded-lg border px-3 py-2.5 text-left transition-colors ${selectedStopId === s.id ? 'border-orange-500/70 bg-orange-500/10' : 'border-slate-800 bg-slate-950/50 hover:border-slate-600'}`}
                >
                  <p className="flex items-center justify-between text-sm font-semibold text-white">
                    {s.name}
                    <ChevronRight className={`h-4 w-4 transition-transform ${selectedStopId === s.id ? 'rotate-90 text-orange-400' : 'text-slate-500'}`} />
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">Tap to see buses and routes serving this stop</p>
                </button>
              ))}
            </div>
          </div>

          {stop && (
            <div className="rounded-xl border border-orange-500/40 bg-slate-900/60 p-5">
              <h3 className="mb-3 flex items-center gap-2 font-bold text-white"><Bus className="h-4 w-4 text-orange-400" /> Buses serving {stop.name}</h3>
              <div className="space-y-3">
                {servingRoutes.map((r) => {
                  const routeBuses = buses.filter((b) => b.routeId === r.id);
                  return (
                    <div key={r.id} className="rounded-lg border border-slate-800 bg-slate-950/50 p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-bold text-white">
                          <span className="mr-2 rounded px-1.5 py-0.5 text-xs" style={{ backgroundColor: `${r.color}22`, color: r.color }}>{r.busNumber}</span>
                          {r.name}
                        </p>
                        <button onClick={() => setRouteFilter(routeFilter === r.id ? null : r.id)} className="text-xs font-semibold text-orange-400 hover:underline">
                          {routeFilter === r.id ? 'Show all routes' : 'Focus on map'}
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">{r.start} to {r.destination} - every {r.headwayMin} min, {r.firstDeparture}-{r.lastDeparture}</p>
                      <div className="mt-2 space-y-1.5">
                        {routeBuses.map((b) => {
                          const eta = sim.busEtaToStop(b, stop.id);
                          return (
                            <div key={b.id} className="flex items-center justify-between rounded bg-slate-900/70 px-2.5 py-1.5 text-xs">
                              <span className="font-semibold text-slate-200">{b.label}</span>
                              <span className={`rounded border px-1.5 ${trafficBadge[eta.trafficLevel].tone}`}>{trafficBadge[eta.trafficLevel].label}</span>
                              <span className="font-mono text-slate-300">{isFinite(eta.seconds) ? formatEta(eta.seconds) : 'terminal'}</span>
                              <span className="text-slate-400"><Users className="mr-1 inline h-3 w-3" />{b.occupancy}/{b.capacity}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
            <h3 className="mb-3 flex items-center gap-2 font-bold text-white"><Route className="h-4 w-4 text-orange-400" /> Journey planner</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-400">Starting point</label>
                <select value={plannerFrom} onChange={(e) => setPlannerFrom(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-white outline-none focus:border-orange-400">
                  <option value="">Select start...</option>
                  {city.stops.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-400">Destination</label>
                <select value={plannerTo} onChange={(e) => setPlannerTo(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-white outline-none focus:border-orange-400">
                  <option value="">Select destination...</option>
                  {city.stops.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            </div>
            {plannerFrom && plannerTo && plannerOptions.length === 0 && (
              <p className="mt-3 rounded-lg border border-dashed border-slate-700 px-3 py-3 text-center text-sm text-slate-500">
                No direct bus connects these stops in the simulated network. Try nearby stops.
              </p>
            )}
            {plannerOptions.length > 0 && (
              <div className="mt-3 space-y-2">
                {plannerOptions.map((o, i) => (
                  <div key={`${o.bus.id}-${o.route.id}`} className={`rounded-lg border p-3 ${i === 0 ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-slate-800 bg-slate-950/50'}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-white">
                        <span className="mr-2 rounded px-1.5 py-0.5 text-xs" style={{ backgroundColor: `${o.route.color}22`, color: o.route.color }}>{o.route.busNumber}</span>
                        {o.route.name}
                        {i === 0 && <span className="ml-2 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-emerald-300">Best ETA</span>}
                      </p>
                      <div className="flex items-center gap-2 text-xs">
                        <span className={`rounded border px-1.5 ${trafficBadge[o.trafficLevel].tone}`}>{trafficBadge[o.trafficLevel].label}</span>
                        {o.delayMin > 0 && <span className="rounded border border-red-500/40 bg-red-500/10 px-1.5 text-red-300">+{o.delayMin} min delay</span>}
                      </div>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-400 sm:grid-cols-3">
                      <span>ETA to boarding: <span className="font-mono text-slate-200">{formatEta(o.etaSeconds)}</span></span>
                      <span>Intermediate stops: <span className="text-slate-200">{o.intermediate}</span></span>
                      <span>Walk to stop: <span className="text-slate-200">{fmtWalk(o.walkMeters)}</span></span>
                      <span>Occupancy: <span className="text-slate-200">{o.bus.occupancy}/{o.bus.capacity}</span></span>
                      <span>Transfers: <span className="text-slate-200">0</span></span>
                      <span>Travel (sim): <span className="text-slate-200">{Math.max(1, Math.round(((paths.get(o.route.id)?.totalKm ?? 0) / 25) * 60))} min</span></span>
                    </div>
                    <div className="mt-2 flex gap-2">
                      <button onClick={() => { setSelectedBusId(o.bus.id); setFollowedRouteId(o.route.id); }} className="rounded bg-orange-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-orange-400">
                        View on map
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="lg:col-span-3 space-y-5">
          <div className="overflow-hidden rounded-xl border border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/80 px-4 py-2.5">
              <p className="flex items-center gap-2 text-sm font-bold text-white">
                <MapIcon className="h-4 w-4 text-orange-400" /> Live city map - {city.name}
                <span className="rounded border border-dashed border-slate-600 px-1.5 text-[10px] uppercase tracking-widest text-slate-500">Simulated</span>
              </p>
              <p className="text-xs text-slate-400">{visibleBuses.length} buses in view</p>
            </div>
            <div className="h-[420px]">
              <CityMap
                city={city}
                buses={visibleBuses}
                routesToDraw={visibleRoutes}
                zones={zones}
                detours={detours}
                paths={paths}
                selectedBusId={selectedBusId}
                highlightStopIds={selectedStopId ? [selectedStopId] : []}
                boardingStopId={plannerFrom || null}
                destinationStopId={plannerTo || null}
                onSelectBus={setSelectedBusId}
                onSelectStop={(id) => { setSelectedStopId(id); const s = getStop(city, id); if (s) setAreaId(s.area); }}
              />
            </div>
          </div>

          {selectedBus && journeyProgress && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 font-bold text-white"><Search className="h-4 w-4 text-orange-400" /> Bus {selectedBus.label}</h3>
                <button onClick={() => setSelectedBusId(null)} className="text-xs text-slate-400 hover:text-slate-200">Close</button>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                {(() => {
                  const np = sim.busNextPrev(selectedBus);
                  const route = city.routes.find((r) => r.id === selectedBus.routeId)!;
                  const eta = sim.busEtaToStop(selectedBus, np.next.id);
                  return (
                    <>
                      <Info label="Route" value={route.name} />
                      <Info label="Current area" value={np.prev.name} />
                      <Info label="Next stop" value={np.next.name} />
                      <Info label="Destination" value={route.destination} />
                      <Info label="Speed (sim)" value={`${Math.round(selectedBus.baseSpeedKmh * (eta.trafficLevel === 'red' ? 0.35 : eta.trafficLevel === 'yellow' ? 0.6 : 1))} km/h`} />
                      <Info label="Occupancy" value={`${selectedBus.occupancy}/${selectedBus.capacity}`} />
                      <Info label={`ETA to ${np.next.name}`} value={formatEta(eta.seconds)} />
                      <Info label="Traffic" value={trafficBadge[eta.trafficLevel].label} />
                    </>
                  );
                })()}
              </div>
              <div className="mt-3">
                <div className="mb-1 flex justify-between text-xs text-slate-400">
                  <span>Journey progress</span><span>{journeyProgress.pct}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${journeyProgress.pct}%`, backgroundColor: selectedBus.color }} />
                </div>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
            <h3 className="mb-3 flex items-center gap-2 font-bold text-white"><AlertTriangle className="h-4 w-4 text-orange-400" /> Safety notifications</h3>
            {safetyNotices.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-700 px-3 py-4 text-center text-sm text-slate-500">
                No safety events. Simulate one from the Detection module to see notifications here.
              </p>
            ) : (
              <ul className="space-y-2">
                {safetyNotices.map((e) => (
                  <li key={e.id} className="flex items-start justify-between gap-3 rounded-lg bg-slate-950/60 px-3 py-2 text-sm">
                    <span className="text-slate-300">{e.label} <span className="text-slate-500">- {e.location}</span></span>
                    <span className="shrink-0 font-mono text-xs text-slate-500">{formatTime(e.timestamp)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-950/60 px-3 py-2">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="truncate text-sm font-semibold text-white" title={value}>{value}</p>
    </div>
  );
}
