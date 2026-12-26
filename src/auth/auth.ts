import type { Role, SessionUser } from '@/sim/types';

export interface DemoAccount {
  username: string;
  password: string;
  role: Role;
  displayName: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  { username: 'passenger', password: 'pass123', role: 'passenger', displayName: 'Demo Passenger' },
  { username: 'driver', password: 'drive123', role: 'driver', displayName: 'Demo Driver' },
  { username: 'admin', password: 'admin123', role: 'admin', displayName: 'Demo Administrator' },
];

const SESSION_KEY = 'safestop-session-v2';

export function saveSession(user: SessionUser) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } catch {
    // ignore
  }
}

export function loadSession(): SessionUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

export function authenticate(username: string, password: string): SessionUser | null {
  const acct = DEMO_ACCOUNTS.find(
    (a) => a.username === username.trim().toLowerCase() && a.password === password,
  );
  if (!acct) return null;
  return { name: acct.displayName, role: acct.role };
}

export function registerPassenger(username: string): SessionUser {
  return { name: username.trim() || 'New Passenger', role: 'passenger' };
}
