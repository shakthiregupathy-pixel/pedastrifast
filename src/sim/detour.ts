import type { CityData, CityRoute } from '@/data/cities';
import { buildRoutePath } from '@/sim/engine';
import type { TrafficZone, Detour } from '@/sim/types';

export function findDetour(city: CityData, route: CityRoute, zones: TrafficZone[]): Detour | null {
  const blocked = zones.filter((z) => z.routeId === route.id && z.level === 'blockage');
  if (blocked.length === 0) return null;
  const path = buildRoutePath(route.id, route.stopIds, (id) => city.stops.find((s) => s.id === id));

  for (const zone of blocked) {
    const i = zone.segIdx;
    const skippedFrom = path.stops[i];
    const skippedTo = path.stops[i + 1];
    if (!skippedFrom || !skippedTo) continue;
    for (const alt of city.routes) {
      if (alt.id === route.id) continue;
      const altPath = buildRoutePath(alt.id, alt.stopIds, (id) => city.stops.find((s) => s.id === id));
      const hasA = alt.stopIds.some((id) => id === skippedFrom.id);
      const hasB = alt.stopIds.some((id) => id === skippedTo.id);
      if (!hasA || !hasB) continue;
      const ia = alt.stopIds.indexOf(skippedFrom.id);
      const ib = alt.stopIds.indexOf(skippedTo.id);
      if (Math.abs(ia - ib) !== 1) continue;
      const extraKm = Math.round(Math.abs(altPath.totalKm - path.totalKm) * 10) / 10;
      const extraMin = Math.round((extraKm / 22) * 60) + alt.headwayMin;
      return { routeId: route.id, segIdx: i, viaStopId: skippedTo.id, extraKm: Math.max(extraKm, 0.4), extraMin: Math.max(extraMin, 3) };
    }
  }
  return null;
}

export function detourLabel(city: CityData, d: Detour): string {
  const via = city.stops.find((s) => s.id === d.viaStopId);
  return via ? via.name : d.viaStopId;
}
