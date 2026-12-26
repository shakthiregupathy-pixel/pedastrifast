import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import type {
  Bus,
  DetectionEvent,
  DriverAlert,
  Role,
  SessionUser,
  SimStats,
  TickHistoryPoint,
  TrafficLevel,
  TrafficZone,
  Detour,
  RoutePathData,
} from './types';
import { DETECTION_SCENARIOS } from './types';
import type { CityData } from '@/data/cities';
import { CITIES, getCity } from '@/data/cities';
import {
  buildRoutePath,
  etaSecondsToKm,
  makeBuses,
  nextStopIndex,
  prevStopIndex,
  tickBus,
  TICK_MS,
} from './engine';
import { findDetour } from './detour';

const STORAGE_KEY = 'safestop-platform-v2';

export interface PersistedState {
  session: SessionUser | null;
  cityId: string | null;
  stats: SimStats;
  events: DetectionEvent[];
  alerts: DriverAlert[];
  history: TickHistoryPoint[];
}

function loadPersisted(): Partial<PersistedState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Partial<PersistedState>) : {};
  } catch {
    return {};
  }
}

export interface CongestionRequest {
  routeId: string;
  segIdx: number;
  level: Exclude<TrafficLevel, 'green'>;
}

export interface SimState {
  running: boolean;
  tick: number;
  cityId: string;
  buses: Bus[];
  zones: TrafficZone[];
  detours: Detour[];
  events: DetectionEvent[];
  alerts: DriverAlert[];
  stats: SimStats;
  history: TickHistoryPoint[];
  session: SessionUser | null;
  audioEnabled: boolean;
  audioPulse: number;
}

function makeInitial(): SimState {
  const persisted = loadPersisted();
  const cityId = persisted.cityId ?? 'puducherry';
  const city = getCity(cityId);
  return {
    running: false,
    tick: 0,
    cityId,
    buses: makeBuses(city, 0),
    zones: [],
    detours: [],
    events: persisted.events ?? [],
    alerts: persisted.alerts ?? [],
    stats: persisted.stats ?? { journeysCompleted: 0, boardings: 0, detectionsTotal: 0, alertsTotal: 0, trafficIncidents: 0 },
    history: persisted.history ?? [],
    session: persisted.session ?? null,
    audioEnabled: true,
    audioPulse: 0,
  };
}

type Action =
  | { type: 'START' }
  | { type: 'PAUSE' }
  | { type: 'RESET' }
  | { type: 'TICK' }
  | { type: 'SET_CITY'; cityId: string }
  | { type: 'CONGESTION'; req: CongestionRequest }
  | { type: 'CLEAR_TRAFFIC'; routeId?: string }
  | { type: 'DETECT'; scenarioId: string; cityId: string; location: string; source: 'software-sim' | 'hardware-sim' }
  | { type: 'HARDWARE_SENSOR'; sensor: 's1' | 's2'; triggered: boolean }
  | { type: 'ALERT_ACTION'; id: string; action: 'ack' | 'resolve' }
  | { type: 'ALERT_ACK_ALL' }
  | { type: 'EMERGENCY'; location: string; cityId: string }
  | { type: 'LOGIN'; user: SessionUser }
  | { type: 'LOGOUT' }
  | { type: 'TOGGLE_AUDIO' }
  | { type: 'CLEAR_FEEDS' }
  | { type: 'CLEAR_AUDIO' };

function alertFromEvent(e: DetectionEvent): DriverAlert {
  const sevMap = { safe: 'info', caution: 'warning', critical: 'critical' } as const;
  const severity = sevMap[e.severity];
  const titleBySeverity = {
    critical: 'CRITICAL: ' + e.label,
    warning: 'Caution: ' + e.label,
    info: 'Info: ' + e.label,
  } as const;
  return {
    id: `al-${e.id}`,
    title: titleBySeverity[severity],
    severity,
    description: `Detection "${e.label}" reported at ${e.location}. Recommended action: ${e.action}.`,
    location: e.location,
    action: e.action,
    timestamp: e.timestamp,
    status: 'active',
  };
}

function reducer(state: SimState, action: Action): SimState {
  switch (action.type) {
    case 'START':
      return { ...state, running: true };
    case 'PAUSE':
      return { ...state, running: false };
    case 'RESET': {
      const city = getCity(state.cityId);
      return { ...state, running: false, tick: 0, buses: makeBuses(city, 0), zones: [], detours: [], events: [], alerts: [], history: [], stats: { journeysCompleted: 0, boardings: 0, detectionsTotal: 0, alertsTotal: 0, trafficIncidents: 0 }, audioPulse: 0 };
    }
    case 'TICK': {
      if (!state.running) return state;
      const now = Date.now();
      const city = getCity(state.cityId);
      const paths = new Map(city.routes.map((r) => [r.id, buildRoutePath(r.id, r.stopIds, (id) => city.stops.find((s) => s.id === id))]));
      let journeysCompleted = 0;
      let boardings = 0;
      const buses = state.buses.map((bus) => {
        const path = paths.get(bus.routeId)!;
        const t = tickBus(bus, path, state.zones, now);
        if (t.completedTrips > bus.completedTrips) journeysCompleted++;
        if (t.arrivedAtStop) boardings += Math.min(t.occupancy, t.occupancy > 0 ? 3 : 0);
        return { ...bus, positionKm: t.positionKm, status: t.status, dwellUntil: t.dwellUntil, completedTrips: t.completedTrips, occupancy: t.occupancy };
      });
      const moving = buses.filter((b) => b.status === 'moving').length;
      const atStop = buses.filter((b) => b.status !== 'moving').length;
      const trafficCounts = { green: 0, yellow: 0, red: 0 } as Record<'green' | 'yellow' | 'red', number>;
      buses.forEach((b) => {
        const zone = zonesForBus(state.zones, b.routeId, b.positionKm);
        trafficCounts[zone]++;
      });
      const point: TickHistoryPoint = { t: now, moving, atStop, green: trafficCounts.green, yellow: trafficCounts.yellow, red: trafficCounts.red };
      const history = [...state.history, point].slice(-120);
      return { ...state, tick: state.tick + 1, buses, history, stats: { ...state.stats, journeysCompleted: state.stats.journeysCompleted + journeysCompleted, boardings: state.stats.boardings + boardings } };
    }
    case 'SET_CITY': {
      if (action.cityId === state.cityId) return state;
      const city = getCity(action.cityId);
      return { ...state, cityId: action.cityId, buses: makeBuses(city, state.tick), zones: [], detours: [], events: [], alerts: [], history: [] };
    }
    case 'CONGESTION': {
      const city = getCity(state.cityId);
      const r = city.routes.find((rr) => rr.id === action.req.routeId);
      if (!r) return state;
      const path = buildRoutePath(r.id, r.stopIds, (id) => city.stops.find((s) => s.id === id));
      const i = Math.min(action.req.segIdx, path.stops.length - 2);
      const fromKm = path.cumKm[i * 4];
      const toKm = path.cumKm[(i + 1) * 4];
      if (fromKm === undefined || toKm === undefined) return state;
      const zone: TrafficZone = {
        id: `z-${Date.now()}`,
        routeId: r.id,
        segIdx: i,
        fromIdx: i * 4,
        toIdx: (i + 1) * 4,
        fromKm,
        toKm,
        level: action.req.level,
        label: `${r.name} - between ${path.stops[i].name} and ${path.stops[i + 1].name}`,
        createdAt: Date.now(),
      };
      const zones = [...state.zones.filter((z) => !(z.routeId === zone.routeId && z.segIdx === zone.segIdx)), zone];
      const stats = { ...state.stats, trafficIncidents: state.stats.trafficIncidents + 1 };
      const levelText = action.req.level === 'blockage' ? 'Road blockage' : action.req.level === 'red' ? 'Heavy congestion' : 'Moderate congestion';
      const alert: DriverAlert = {
        id: `al-traf-${Date.now()}`,
        title: `Traffic warning: ${levelText}`,
        severity: action.req.level === 'yellow' ? 'warning' : 'critical',
        description: `${levelText} reported on ${zone.label}. Reduce speed and follow diversion guidance if posted.`,
        location: zone.label,
        action: action.req.level === 'blockage' ? 'Do not enter blocked segment. Follow the alternative route.' : 'Reduce speed, keep safe distance, expect delays.',
        timestamp: Date.now(),
        status: 'active',
      };
      const detour = action.req.level === 'blockage' ? findDetour(city, r, zones) : null;
      const detours = detour
        ? [...state.detours.filter((d) => d.routeId !== r.id), detour]
        : state.detours.filter((d) => d.routeId !== r.id);
      return { ...state, zones, detours, stats, alerts: [alert, ...state.alerts].slice(0, 200), audioPulse: action.req.level === 'blockage' || action.req.level === 'red' ? state.audioPulse + 1 : state.audioPulse };
    }
    case 'CLEAR_TRAFFIC': {
      const zones = action.routeId ? state.zones.filter((z) => z.routeId !== action.routeId) : [];
      return { ...state, zones, detours: action.routeId ? state.detours.filter((d) => d.routeId !== action.routeId) : [] };
    }
    case 'DETECT': {
      const scenario = DETECTION_SCENARIOS.find((s) => s.id === action.scenarioId);
      if (!scenario) return state;
      const event: DetectionEvent = {
        id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        scenarioId: scenario.id,
        label: scenario.label,
        severity: scenario.severity,
        location: action.location,
        cityId: action.cityId,
        timestamp: Date.now(),
        status: 'open',
        action: scenario.action,
        source: action.source,
      };
      const alert = alertFromEvent(event);
      return {
        ...state,
        events: [event, ...state.events].slice(0, 200),
        alerts: [alert, ...state.alerts].slice(0, 200),
        stats: { ...state.stats, detectionsTotal: state.stats.detectionsTotal + 1, alertsTotal: state.stats.alertsTotal + 1 },
        audioPulse: scenario.severity === 'critical' ? state.audioPulse + 1 : state.audioPulse,
      };
    }
    case 'HARDWARE_SENSOR': {
      const scenarioId = action.triggered ? (action.sensor === 's1' ? 'crossing-road' : 'near-moving-bus') : 'safe-zone';
      const scenario = DETECTION_SCENARIOS.find((s) => s.id === scenarioId)!;
      const event: DetectionEvent = {
        id: `ev-hw-${Date.now()}`,
        scenarioId: scenario.id,
        label: scenario.label,
        severity: scenario.severity,
        location: 'Hardware sensor ' + action.sensor.toUpperCase() + ' - crossing zone',
        cityId: state.cityId,
        timestamp: Date.now(),
        status: 'open',
        action: scenario.action,
        source: 'hardware-sim',
      };
      const alert = alertFromEvent(event);
      return {
        ...state,
        events: [event, ...state.events].slice(0, 200),
        alerts: [alert, ...state.alerts].slice(0, 200),
        stats: { ...state.stats, detectionsTotal: state.stats.detectionsTotal + 1, alertsTotal: state.stats.alertsTotal + 1 },
        audioPulse: scenario.severity === 'critical' && action.triggered ? state.audioPulse + 1 : state.audioPulse,
      };
    }
    case 'ALERT_ACTION': {
      const alerts = state.alerts.map((a) =>
        a.id === action.id ? { ...a, status: action.action === 'ack' ? ('acknowledged' as const) : ('resolved' as const) } : a,
      );
      return { ...state, alerts };
    }
    case 'ALERT_ACK_ALL':
      return { ...state, alerts: state.alerts.map((a) => (a.status === 'active' ? { ...a, status: 'acknowledged' as const } : a)) };
    case 'EMERGENCY': {
      const alert: DriverAlert = {
        id: `al-emg-${Date.now()}`,
        title: 'EMERGENCY: Emergency stop requested',
        severity: 'critical',
        description: `Emergency triggered at ${action.location}. Stop the bus when safe and await instructions.`,
        location: action.location,
        action: 'Stop the bus, open doors only at a safe location, follow dispatcher instructions.',
        timestamp: Date.now(),
        status: 'active',
      };
      return { ...state, alerts: [alert, ...state.alerts].slice(0, 200), stats: { ...state.stats, alertsTotal: state.stats.alertsTotal + 1 }, audioPulse: state.audioPulse + 1 };
    }
    case 'LOGIN':
      return { ...state, session: action.user };
    case 'LOGOUT':
      return { ...state, session: null };
    case 'TOGGLE_AUDIO':
      return { ...state, audioEnabled: !state.audioEnabled };
    case 'CLEAR_AUDIO':
      return { ...state, audioPulse: 0 };
    case 'CLEAR_FEEDS':
      return { ...state, events: [], alerts: [], history: [] };
  }
}

function zonesForBus(zones: TrafficZone[], routeId: string, km: number): 'green' | 'yellow' | 'red' {
  let level: 'green' | 'yellow' | 'red' = 'green';
  for (const z of zones) {
    if (z.routeId !== routeId) continue;
    if (km >= z.fromKm - 0.05 && km <= z.toKm + 0.05) {
      const lvl = z.level === 'blockage' ? 'red' : z.level;
      if (lvl === 'red') return 'red';
      if (lvl === 'yellow') level = 'yellow';
    }
  }
  return level;
}

interface SimContextValue extends SimState {
  start: () => void;
  pause: () => void;
  reset: () => void;
  setCity: (id: string) => void;
  setCongestion: (req: CongestionRequest) => void;
  clearTraffic: (routeId?: string) => void;
  detect: (scenarioId: string, location?: string, source?: 'software-sim' | 'hardware-sim') => void;
  hardwareSensor: (sensor: 's1' | 's2', triggered: boolean) => void;
  alertAction: (id: string, action: 'ack' | 'resolve') => void;
  ackAll: () => void;
  triggerEmergency: (location?: string) => void;
  login: (user: SessionUser) => void;
  logout: () => void;
  toggleAudio: () => void;
  clearAudio: () => void;
  clearFeeds: () => void;
  city: CityData;
  allCities: CityData[];
  softScenarios: typeof DETECTION_SCENARIOS;
  paths: Map<string, RoutePathData>;
  busPath: (routeId: string) => RoutePathData;
  busEtaToStop: (bus: Bus, stopId: string) => { seconds: number; trafficLevel: 'green' | 'yellow' | 'red'; delayMin: number };
  busNextPrev: (bus: Bus) => { next: import('@/data/cities').CityStop; prev: import('@/data/cities').CityStop; nextIdx: number; prevIdx: number };
}

const SimContext = createContext<SimContextValue | null>(null);

export function SimProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, makeInitial);
  const pathsRef = useRef(new Map<string, RoutePathData>());

  const city = getCity(state.cityId);
  const marker = pathsRef.current.get('__city__');
  if (!marker || marker.routeId !== city.id) {
    const map = new Map<string, RoutePathData>();
    for (const r of city.routes) {
      map.set(r.id, buildRoutePath(r.id, r.stopIds, (id) => city.stops.find((s) => s.id === id)));
    }
    map.set('__city__', { routeId: city.id, stops: [], pts: [], cumKm: [], totalKm: 0 });
    pathsRef.current = map;
  }

  useEffect(() => {
    if (!state.running) return;
    const id = window.setInterval(() => dispatch({ type: 'TICK' }), TICK_MS);
    return () => window.clearInterval(id);
  }, [state.running]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const payload: PersistedState = {
          session: state.session,
          cityId: state.cityId,
          stats: state.stats,
          events: state.events.slice(0, 100),
          alerts: state.alerts.slice(0, 100),
          history: state.history.slice(-60),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // storage full or unavailable; demo continues in memory
      }
    }, 400);
    return () => window.clearTimeout(t);
  }, [state.session, state.cityId, state.stats, state.events, state.alerts, state.history]);

  const start = useCallback(() => dispatch({ type: 'START' }), []);
  const pause = useCallback(() => dispatch({ type: 'PAUSE' }), []);
  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);
  const setCity = useCallback((id: string) => dispatch({ type: 'SET_CITY', cityId: id }), []);
  const setCongestion = useCallback((req: CongestionRequest) => dispatch({ type: 'CONGESTION', req }), []);
  const clearTraffic = useCallback((routeId?: string) => dispatch({ type: 'CLEAR_TRAFFIC', routeId }), []);
  const detect = useCallback(
    (scenarioId: string, location?: string, source: 'software-sim' | 'hardware-sim' = 'software-sim') =>
      dispatch({ type: 'DETECT', scenarioId, cityId: getCityRef.current, location: location ?? 'Crossing zone - SafeStop', source }),
    [],
  );
  const getCityRef = useRef(state.cityId);
  useEffect(() => {
    getCityRef.current = state.cityId;
  }, [state.cityId]);
  const hardwareSensor = useCallback((sensor: 's1' | 's2', triggered: boolean) => dispatch({ type: 'HARDWARE_SENSOR', sensor, triggered }), []);
  const alertAction = useCallback((id: string, action: 'ack' | 'resolve') => dispatch({ type: 'ALERT_ACTION', id, action }), []);
  const ackAll = useCallback(() => dispatch({ type: 'ALERT_ACK_ALL' }), []);
  const triggerEmergency = useCallback((location?: string) => dispatch({ type: 'EMERGENCY', location: location ?? 'Route position', cityId: getCityRef.current }), []);
  const login = useCallback((user: SessionUser) => dispatch({ type: 'LOGIN', user }), []);
  const logout = useCallback(() => dispatch({ type: 'LOGOUT' }), []);
  const toggleAudio = useCallback(() => dispatch({ type: 'TOGGLE_AUDIO' }), []);
  const clearAudio = useCallback(() => dispatch({ type: 'CLEAR_AUDIO' }), []);
  const clearFeeds = useCallback(() => dispatch({ type: 'CLEAR_FEEDS' }), []);

  const busPath = useCallback(
    (routeId: string) => {
      const p = pathsRef.current.get(routeId);
      if (p) return p;
      const r = city.routes.find((rr) => rr.id === routeId);
      const built = buildRoutePath(routeId, r?.stopIds ?? [], (id) => city.stops.find((s) => s.id === id));
      pathsRef.current.set(routeId, built);
      return built;
    },
    [city],
  );

  const busNextPrev = useCallback(
    (bus: Bus) => {
      const path = busPath(bus.routeId);
      const nIdx = nextStopIndex(path, bus.positionKm);
      const pIdx = prevStopIndex(path, bus.positionKm);
      return { next: path.stops[nIdx], prev: path.stops[pIdx], nextIdx: nIdx, prevIdx: pIdx };
    },
    [busPath],
  );

  const busEtaToStop = useCallback(
    (bus: Bus, stopId: string) => {
      const path = busPath(bus.routeId);
      const idx = path.stops.findIndex((s) => s.id === stopId);
      if (idx < 0) return { seconds: Infinity, trafficLevel: 'green' as const, delayMin: 0 };
      const stopKm = path.cumKm[idx * 4];
      const seconds = etaSecondsToKm(path, bus.positionKm, stopKm, bus, state.zones);
      const tf = trafficFactorAt(state.zones, bus.routeId, bus.positionKm);
      const baseline = etaSecondsToKm(path, bus.positionKm, stopKm, { ...bus, baseSpeedKmh: bus.baseSpeedKmh }, []);
      const delayMin = Math.max(0, Math.round((seconds - baseline) / 60));
      return { seconds, trafficLevel: tf, delayMin };
    },
    [busPath, state.zones],
  );

  const value = useMemo<SimContextValue>(
    () => ({
      ...state,
      start,
      pause,
      reset,
      setCity,
      setCongestion,
      clearTraffic,
      detect,
      hardwareSensor,
      alertAction,
      ackAll,
      triggerEmergency,
      login,
      logout,
      toggleAudio,
      clearAudio,
      clearFeeds,
      city,
      allCities: CITIES,
      softScenarios: DETECTION_SCENARIOS,
      paths: pathsRef.current,
      busPath,
      busNextPrev,
      busEtaToStop,
    }),
    [state, start, pause, reset, setCity, setCongestion, clearTraffic, detect, hardwareSensor, alertAction, ackAll, triggerEmergency, login, logout, toggleAudio, clearAudio, clearFeeds, city, busPath, busNextPrev, busEtaToStop],
  );

  return <SimContext.Provider value={value}>{children}</SimContext.Provider>;
}

function trafficFactorAt(zones: TrafficZone[], routeId: string, km: number): 'green' | 'yellow' | 'red' {
  return zonesForBus(zones, routeId, km);
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSim() {
  const ctx = useContext(SimContext);
  if (!ctx) throw new Error('useSim must be used within SimProvider');
  return ctx;
}
