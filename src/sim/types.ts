import type { CityStop } from '@/data/cities';

export type Role = 'passenger' | 'driver' | 'admin';

export interface SessionUser {
  name: string;
  role: Role;
}

export type TrafficLevel = 'green' | 'yellow' | 'red' | 'blockage';

export type BusStatus = 'moving' | 'at_stop' | 'turnaround';

export interface Bus {
  id: string;
  label: string;
  routeId: string;
  cityId: string;
  color: string;
  positionKm: number;
  baseSpeedKmh: number;
  status: BusStatus;
  dwellUntil: number;
  occupancy: number;
  capacity: number;
  completedTrips: number;
  lastStopIdx: number;
  trafficDelayMin: number;
}

export type DetectionSeverity = 'safe' | 'caution' | 'critical';

export interface DetectionScenario {
  id: string;
  label: string;
  severity: DetectionSeverity;
  action: string;
}

export const DETECTION_SCENARIOS: DetectionScenario[] = [
  { id: 'approaching-stop', label: 'Passenger approaching the bus stop', severity: 'caution', action: 'LCD shows approaching message; short buzzer beep' },
  { id: 'near-road', label: 'Passenger detected near the road', severity: 'caution', action: 'Warning issued to nearby drivers; buzzer beep' },
  { id: 'safe-zone', label: 'Passenger waiting in designated safe zone', severity: 'safe', action: 'Green LED on; LCD shows safe-waiting message' },
  { id: 'crossing-road', label: 'Passenger attempting to cross the road', severity: 'critical', action: 'Red LED + continuous buzzer; critical driver alert' },
  { id: 'near-moving-bus', label: 'Passenger approaching a moving bus', severity: 'critical', action: 'Red LED + buzzer; driver asked to hold position' },
  { id: 'boarding-area', label: 'Passenger detected near boarding area', severity: 'safe', action: 'LCD shows boarding info; green LED on' },
];

export interface DetectionEvent {
  id: string;
  scenarioId: string;
  label: string;
  severity: DetectionSeverity;
  location: string;
  cityId: string;
  timestamp: number;
  status: 'open' | 'handled';
  action: string;
  source: 'software-sim' | 'hardware-sim';
}

export type AlertSeverity = 'critical' | 'warning' | 'info';
export type AlertStatus = 'active' | 'acknowledged' | 'resolved';

export interface DriverAlert {
  id: string;
  title: string;
  severity: AlertSeverity;
  description: string;
  location: string;
  action: string;
  timestamp: number;
  status: AlertStatus;
}

export interface DetourInfo {
  routeId: string;
  segIdx: number;
  viaStopId: string;
  extraKm: number;
  extraMin: number;
}

export interface SimStats {
  journeysCompleted: number;
  boardings: number;
  detectionsTotal: number;
  alertsTotal: number;
  trafficIncidents: number;
}

export interface TickHistoryPoint {
  t: number;
  moving: number;
  atStop: number;
  green: number;
  yellow: number;
  red: number;
}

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

export interface Detour {
  routeId: string;
  segIdx: number;
  viaStopId: string;
  extraKm: number;
  extraMin: number;
}

export interface RoutePathData {
  routeId: string;
  stops: CityStop[];
  pts: [number, number][];
  cumKm: number[];
  totalKm: number;
}
