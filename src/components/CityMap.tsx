import { useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Bus, TrafficZone, Detour, RoutePathData } from '@/sim/types';
import type { CityData, CityRoute } from '@/data/cities';
import { getStop } from '@/data/cities';
import { positionOnPath } from '@/sim/engine';

interface Props {
  city: CityData;
  buses: Bus[];
  routesToDraw: CityRoute[];
  zones: TrafficZone[];
  detours: Detour[];
  paths: Map<string, RoutePathData>;
  selectedBusId: string | null;
  highlightStopIds: string[];
  boardingStopId?: string | null;
  destinationStopId?: string | null;
  onSelectBus: (id: string) => void;
  onSelectStop: (stopId: string) => void;
}

function busIcon(color: string, moving: boolean) {
  return L.divIcon({
    className: '',
    html: `<div style="transform:scale(${moving ? 1 : 0.9});display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px;background:${color};border:2.5px solid #0f172a;box-shadow:0 0 10px ${color}88;font-size:13px;">&#128652;</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

function stopIcon(active: boolean) {
  return L.divIcon({
    className: '',
    html: `<div style="width:${active ? 16 : 11}px;height:${active ? 16 : 11}px;border-radius:9999px;background:${active ? '#f97316' : '#38bdf8'};border:2px solid #0f172a;box-shadow:0 0 6px ${active ? '#f97316' : '#38bdf8'}66;"></div>`,
    iconSize: active ? [16, 16] : [11, 11],
    iconAnchor: active ? [8, 8] : [5.5, 5.5],
  });
}

export default function CityMap({
  city,
  buses,
  routesToDraw,
  zones,
  detours,
  paths,
  selectedBusId,
  highlightStopIds,
  boardingStopId,
  destinationStopId,
  onSelectBus,
  onSelectStop,
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const selectBusRef = useRef(onSelectBus);
  const selectStopRef = useRef(onSelectStop);
  selectBusRef.current = onSelectBus;
  selectStopRef.current = onSelectStop;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: city.center,
      zoom: 13,
      zoomControl: true,
      attributionControl: true,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const routeById = useMemo(() => new Map(city.routes.map((r) => [r.id, r])), [city]);
  const drawnIds = useMemo(() => new Set(routesToDraw.map((r) => r.id)), [routesToDraw]);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();

    const drawnStops = new Set<string>();

    for (const route of routesToDraw) {
      const path = paths.get(route.id);
      if (!path || path.pts.length < 2) continue;

      L.polyline(path.pts, { color: route.color, weight: 5, opacity: 0.3 }).addTo(layer);
      L.polyline(path.pts, { color: route.color, weight: 2.5, opacity: 0.95 }).addTo(layer);

      const detour = detours.find((d) => d.routeId === route.id);
      if (detour) {
        const via = getStop(city, detour.viaStopId);
        if (via) {
          const a = path.stops[detour.segIdx];
          const b = path.stops[detour.segIdx + 1];
          if (a && b) {
            L.polyline(
              [[a.lat, a.lng], [via.lat, via.lng], [b.lat, b.lng]],
              { color: '#facc15', weight: 4, dashArray: '8 8', opacity: 0.95 },
            ).addTo(layer);
          }
        }
      }

      const first = path.pts[0];
      const last = path.pts[path.pts.length - 1];
      L.marker(first, {
        icon: L.divIcon({
          className: '',
          html: `<div style="font-size:10px;font-weight:700;background:#0f172a;color:${route.color};border:1px solid ${route.color};border-radius:6px;padding:1px 5px;">START</div>`,
          iconSize: [44, 16],
          iconAnchor: [22, 8],
        }),
      }).addTo(layer);
      L.marker(last, {
        icon: L.divIcon({
          className: '',
          html: `<div style="font-size:10px;font-weight:700;background:#0f172a;color:${route.color};border:1px solid ${route.color};border-radius:6px;padding:1px 5px;">END</div>`,
          iconSize: [36, 16],
          iconAnchor: [18, 8],
        }),
      }).addTo(layer);

      for (const sid of route.stopIds) {
        if (drawnStops.has(sid)) continue;
        drawnStops.add(sid);
        const stop = getStop(city, sid);
        if (!stop) continue;
        const active = highlightStopIds.includes(sid) || sid === boardingStopId || sid === destinationStopId;
        L.marker([stop.lat, stop.lng], { icon: stopIcon(active) })
          .bindTooltip(stop.name, { direction: 'top' })
          .on('click', () => selectStopRef.current(sid))
          .addTo(layer);
      }
    }

    for (const z of zones) {
      if (!drawnIds.has(z.routeId)) continue;
      const route = routeById.get(z.routeId);
      const path = paths.get(z.routeId);
      if (!route || !path) continue;
      const a = path.stops[z.segIdx];
      const b = path.stops[z.segIdx + 1];
      if (!a || !b) continue;
      const color = z.level === 'blockage' ? '#991b1b' : z.level === 'red' ? '#ef4444' : '#eab308';
      L.polyline([[a.lat, a.lng], [b.lat, b.lng]], { color, weight: 12, opacity: 0.4 }).addTo(layer);
      L.polyline([[a.lat, a.lng], [b.lat, b.lng]], {
        color,
        weight: 4,
        dashArray: z.level === 'blockage' ? '2 10' : undefined,
        opacity: 0.95,
      }).addTo(layer);
      L.marker([(a.lat + b.lat) / 2, (a.lng + b.lng) / 2], {
        icon: L.divIcon({
          className: '',
          html: `<div style="background:${color};color:#0f172a;font-size:10px;font-weight:800;border-radius:6px;padding:1px 6px;white-space:nowrap;">${z.level === 'blockage' ? 'BLOCKED' : z.level === 'red' ? 'HEAVY' : 'MODERATE'}</div>`,
          iconSize: [74, 16],
          iconAnchor: [37, 8],
        }),
      }).addTo(layer);
    }

    for (const bus of buses) {
      if (!drawnIds.has(bus.routeId)) continue;
      const path = paths.get(bus.routeId);
      if (!path) continue;
      const { latlng } = positionOnPath(path, bus.positionKm);
      const moving = bus.status === 'moving';
      L.marker(latlng, { icon: busIcon(bus.color, moving), zIndexOffset: 1000 })
        .bindTooltip(
          `${bus.label} - ${routeById.get(bus.routeId)?.name ?? ''}${moving ? '' : bus.status === 'at_stop' ? ' (at stop)' : ' (turnaround)'}`,
          { direction: 'top', offset: [0, -14] },
        )
        .on('click', () => selectBusRef.current(bus.id))
        .addTo(layer);
      if (bus.id === selectedBusId) {
        L.circle(latlng, { radius: 90, color: bus.color, weight: 2, fillOpacity: 0.08 }).addTo(layer);
      }
    }
  }, [city, buses, routesToDraw, zones, detours, paths, selectedBusId, highlightStopIds, boardingStopId, destinationStopId, routeById, drawnIds]);

  useEffect(() => {
    const map = mapRef.current;
    if (map) map.setView(city.center, 13);
  }, [city]);

  return <div ref={containerRef} className="h-full w-full" />;
}
