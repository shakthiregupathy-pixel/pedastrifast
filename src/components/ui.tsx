import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

export function Card({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-slate-700/60 bg-slate-800/60 p-5 shadow-lg shadow-slate-950/30 backdrop-blur ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionTitle({
  icon,
  title,
  subtitle,
}: {
  icon: ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-4 flex items-start gap-3">
      <div className="mt-0.5 rounded-lg bg-slate-700/60 p-2 text-orange-400">{icon}</div>
      <div>
        <h2 className="text-lg font-semibold leading-tight text-white">{title}</h2>
        {subtitle && <p className="text-sm text-slate-400">{subtitle}</p>}
      </div>
    </div>
  );
}

type BadgeTone = 'green' | 'red' | 'orange' | 'slate' | 'blue';

const badgeTones: Record<BadgeTone, string> = {
  green: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  red: 'bg-red-500/15 text-red-300 border-red-500/40',
  orange: 'bg-orange-500/15 text-orange-300 border-orange-500/40',
  slate: 'bg-slate-500/15 text-slate-300 border-slate-500/40',
  blue: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
};

export function Badge({
  tone = 'slate',
  children,
}: {
  tone?: BadgeTone;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${badgeTones[tone]}`}
    >
      {children}
    </span>
  );
}

export function Button({
  onClick,
  children,
  variant = 'default',
  disabled = false,
  className = '',
}: {
  onClick?: () => void;
  children: ReactNode;
  variant?: 'default' | 'danger' | 'success' | 'ghost';
  disabled?: boolean;
  className?: string;
}) {
  const variants = {
    default:
      'bg-orange-500 text-slate-950 hover:bg-orange-400 focus-visible:outline-orange-400',
    danger:
      'bg-red-600 text-white hover:bg-red-500 focus-visible:outline-red-400',
    success:
      'bg-emerald-600 text-white hover:bg-emerald-500 focus-visible:outline-emerald-400',
    ghost:
      'bg-slate-700/70 text-slate-200 hover:bg-slate-600 focus-visible:outline-slate-400',
  } as const;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40 ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function SimulatedTag({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded border border-dashed border-slate-500/70 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400 ${className}`}
    >
      Simulated
    </span>
  );
}

export function StatusDot({ tone }: { tone: 'green' | 'red' | 'orange' | 'slate' }) {
  const tones = {
    green: 'bg-emerald-400 shadow-emerald-400/60',
    red: 'bg-red-500 shadow-red-500/60',
    orange: 'bg-orange-400 shadow-orange-400/60',
    slate: 'bg-slate-500 shadow-slate-500/40',
  } as const;
  return <span className={`inline-block h-2.5 w-2.5 rounded-full shadow-[0_0_8px] ${tones[tone]}`} />;
}

export function StatusRow({
  label,
  tone,
  value,
}: {
  label: string;
  tone: 'green' | 'red' | 'orange' | 'slate';
  value: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-slate-900/50 px-3 py-2">
      <span className="flex items-center gap-2 text-sm text-slate-300">
        <StatusDot tone={tone} />
        {label}
      </span>
      <span className="text-sm font-semibold text-white">{value}</span>
    </div>
  );
}

export function EmptyState({ icon, message }: { icon: ReactNode; message: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-700 py-8 text-center text-sm text-slate-500">
      {icon}
      {message}
    </div>
  );
}

export function DangerBanner({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-red-500/60 bg-red-950/60 px-4 py-3 text-red-200">
      <AlertTriangle className="h-5 w-5 shrink-0 text-red-400" />
      <p className="text-sm font-medium">{children}</p>
    </div>
  );
}

export function SafeBanner({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-emerald-500/50 bg-emerald-950/50 px-4 py-3 text-emerald-200">
      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
      <p className="text-sm font-medium">{children}</p>
    </div>
  );
}
