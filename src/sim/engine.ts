import type { CityData, CityStop } from '@/data/cities';
import { distanceKm } from '@/data/cities';
import type { Bus, RoutePathData, TrafficLevel } from './types';

export function buildRoutePath(routeId: string, routeStopIds: string[], stopsById: (id: string) => CityStop | undefined): RoutePathData {
  const stops = routeStopIds
    .map((id) => stopsById(id))
    .filter((s): s is CityStop => Boolean(s));
  const pts: [number, number][] = [];
  const cumKm: number[] = [];
  let total = 0;
  for (let i = 0; i < stops.length; i++) {
    const a = stops[i];
    if (i === 0) {
      pts.push([a.lat, a.lng]);
      cumKm.push(0);
      continue;
    }
    const b = stops[i - 1];
    const segLen = distanceKm(b, a);
    // subdivide each leg so buses follow a road-like polyline, not straight chords
    const SUB = 4;
    for (let s = 1; s <= SUB; s++) {
      const f = s / SUB;
      const jitter = s < SUB ? ((s % 2 === 0 ? 1 : -1) * 0.0009) : 0;
      pts.push([a.lat + (b.lat - a.lat) * (1 - f) + jitter, a.lng + (b.lng - a.lng) * (1 - f) + jitter * 1.3]);
      const prev = pts[pts.length - 2];
      total += distanceKm({ lat: prev[0], lng: prev[1] }, { lat: pts[pts.length - 1][0], lng: pts[pts.length - 1][1] });
      cumKm.push(total);
    }
  }
  return { routeId, stops, pts, cumKm, totalKm: total };
}

export function positionOnPath(
  path: RoutePathData,
  km: number,
): { latlng: [number, number]; bearing: number } {
  const { pts, cumKm } = path;
  const target = Math.min(Math.max(km, 0), cumKm[cumKm.length - 1]);
  let i = 1;
  while (i < cumKm.length - 1 && cumKm[i] < target) i++;
  const a = pts[i - 1];
  const b = pts[i];
  const segStart = cumKm[i - 1];
  const segEnd = cumKm[i];
  const f = segEnd > segStart ? (target - segStart) / (segEnd - segStart) : 0;
  const lat = a[0] + (b[0] - a[0]) * f;
  const lng = a[1] + (b[1] - a[1]) * f;
  const bearing = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return { latlng: [lat, lng], bearing };
}

const SPEED_LIMITS: Record<TrafficLevel, number> = {
  green: 1,
  yellow: 0.6,
  red: 0.35,
  blockage: 0.15,
};

export interface TrafficZone {
  id: string;
  routeId: string;
  segIdx: number;
  fromIdx: number;
  toIdx: number;
  fromKm: number;
  toKm: number;
  level: Exclude<TrafficLevel, 'green'>;
  label: string;
  createdAt: number;
}

export function trafficFactorFor(path: RoutePathData, km: number, zones: TrafficZone[]): number {
  let f = 1;
  for (const z of zones) {
    if (z.routeId !== path.routeId) continue;
    if (km >= z.fromKm - 0.05 && km <= z.toKm + 0.05) {
      f = Math.min(f, SPEED_LIMITS[z.level]);
    }
  }
  return f;
}

export function activeZoneFor(path: RoutePathData, km: number, zones: TrafficZone[]): TrafficZone | undefined {
  for (const z of zones) {
    if (z.routeId !== path.routeId) continue;
    if (km >= z.fromKm - 0.05 && km <= z.toKm + 0.05) return z;
  }
  return undefined;
}

export interface BusTick {
  positionKm: number;
  status: Bus['status'];
  dwellUntil: number;
  completedTrips: number;
  occupancy: number;
  arrivedAtStop: CityStop | null;
}

const DWELL_MS = 6000;
const TURNAROUND_MS = 10000;

export function tickBus(
  bus: Bus,
  path: RoutePathData,
  zones: TrafficZone[],
  now: number,
): BusTick {
  if (bus.status === 'at_stop' || bus.status === 'turnaround') {
    if (now < bus.dwellUntil) {
      return { positionKm: bus.positionKm, status: bus.status, dwellUntil: bus.dwellUntil, completedTrips: bus.completedTrips, occupancy: bus.occupancy, arrivedAtStop: null };
    }
    const nextStatus: Bus['status'] = 'moving';
    const bumped = bus.status === 'turnaround';
    return { positionKm: bus.positionKm, status: nextStatus, dwellUntil: 0, completedTrips: bus.completedTrips + (bumped ? 1 : 0), occupancy: bus.occupancy, arrivedAtStop: null };
  }

  const tf = trafficFactorFor(path, bus.positionKm, zones);
  const nearStop = stopApproachFactor(path, bus.positionKm);
  const speed = bus.baseSpeedKmh * tf * nearStop;
  const deltaKm = (speed * (TICK_MS / 1000)) / 3600;
  let km = bus.positionKm + deltaKm;

  if (km >= path.totalKm) {
    return { positionKm: path.totalKm, status: 'turnaround', dwellUntil: now + TURNAROUND_MS, completedTrips: bus.completedTrips, occupancy: bus.occupancy, arrivedAtStop: path.stops[path.stops.length - 1] };
  }

  // arrive at the next stop if we crossed its cumulative distance
  for (let i = 0; i < path.stops.length; i++) {
    const stopKm = path.cumKm[i * 4];
    if (stopKm !== undefined && bus.positionKm < stopKm && km >= stopKm) {
      return { positionKm: stopKm, status: 'at_stop', dwellUntil: now + DWELL_MS, completedTrips: bus.completedTrips, occupancy: bus.occupancy, arrivedAtStop: path.stops[i] };
    }
  }

  return { positionKm: km, status: 'moving', dwellUntil: 0, completedTrips: bus.completedTrips, occupancy: bus.occupancy, arrivedAtStop: null };
}

export function stopApproachFactor(path: RoutePathData, km: number): number {
  for (let i = 0; i < path.stops.length; i++) {
    const stopKm = path.cumKm[i * 4];
    if (stopKm === undefined) continue;
    const d = Math.abs(stopKm - km);
    if (d < 0.12) return Math.max(0.35, d / 0.12);
  }
  return 1;
}

export function nextStopIndex(path: RoutePathData, km: number): number {
  for (let i = 0; i < path.stops.length; i++) {
    if (path.cumKm[i * 4] > km + 0.001) return i;
  }
  return path.stops.length - 1;
}

export function prevStopIndex(path: RoutePathData, km: number): number {
  let idx = 0;
  for (let i = 0; i < path.stops.length; i++) {
    if (path.cumKm[i * 4] <= km + 0.001) idx = i;
  }
  return idx;
}

export function etaSecondsToKm(path: RoutePathData, fromKm: number, toKm: number, bus: Bus, zones: TrafficZone[]): number {
  if (toKm <= fromKm) return 0;
  let t = 0;
  const step = 0.05;
  for (let km = fromKm; km < toKm; km += step) {
    const tf = trafficFactorFor(path, km, zones);
    const sf = stopApproachFactor(path, km);
    const speed = Math.max(bus.baseSpeedKmh * tf * sf, 4);
    t += (step / speed) * 3600;
  }
  return Math.round(t);
}

export const TICK_MS = 700;

export function makeBuses(city: CityData, tick: number): Bus[] {
  const buses: Bus[] = [];
  city.routes.forEach((r, ri) => {
    const count = 2 + (ri % 2);
    for (let b = 0; b < count; b++) {
      const idx = buses.length + 1;
      buses.push({
        id: `${city.id}-${r.id}-b${b}`,
        label: `${r.busNumber}-${String.fromCharCode(65 + b)}`,
        routeId: r.id,
        cityId: city.id,
        color: r.color,
        positionKm: ((tick * 7919 + ri * 104729 + b * 15485863) % 100) / 100 * (r.stopIds.length - 1) * 0.9 * 2,
        baseSpeedKmh: 26 + ((ri + b) % 3) * 5,
        status: 'moving',
        dwellUntil: 0,
        occupancy: 8 + ((tick * 31 + ri * 17 + b * 13) % 30),
        capacity: 42,
        completedTrips: 0,
        lastStopIdx: 0,
        trafficDelayMin: 0,
      });
    }
  });
  buses.forEach((bus) => {
    const r = city.routes.find((rr) => rr.id === bus.routeId)!;
    const path = buildRoutePath(r.id, r.stopIds, (id) => city.stops.find((s) => s.id === id));
    bus.positionKm = Math.min(bus.positionKm, path.totalKm * 0.95);
  });
  return buses;
}
