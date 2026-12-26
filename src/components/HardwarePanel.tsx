import { useEffect, useState } from 'react';
import {
  Cpu,
  Gauge,
  Lightbulb,
  Monitor,
  Volume2,
  Zap,
  Footprints,
  ShieldAlert,
  Radio,
} from 'lucide-react';
import { useSim } from '@/sim/store';
import { formatTime } from '@/sim/format';
import type { DetectionSeverity } from '@/sim/types';

const SEV_DOT: Record<DetectionSeverity, string> = {
  safe: 'bg-emerald-400',
  caution: 'bg-yellow-400',
  critical: 'bg-red-500',
};

const SEV_BADGE: Record<DetectionSeverity, string> = {
  safe: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  caution: 'border-yellow-500/40 bg-yellow-500/10 text-yellow-300',
  critical: 'border-red-500/40 bg-red-500/10 text-red-300',
};

export function HardwarePanel() {
  const sim = useSim();
  const [s1, setS1] = useState(false);
  const [s2, setS2] = useState(false);
  const [lcdMsg, setLcdMsg] = useState('SafeStop ready');

  // LCD mirrors the most recent detection event, like the real device would
  useEffect(() => {
    const latest = sim.events[0];
    if (latest) setLcdMsg(latest.severity === 'critical' ? 'ALERT: stay back' : latest.label.slice(0, 16));
    else setLcdMsg('SafeStop ready');
  }, [sim.events]);

  const toggleSensor = (which: 's1' | 's2') => {
    const next = which === 's1' ? !s1 : !s2;
    if (which === 's1') setS1(next);
    else setS2(next);
    sim.hardwareSensor(which, next);
  };

  const rowCls = (on: boolean, danger = false) =>
    `flex items-center justify-between rounded-lg px-3 py-2 text-sm ${
      on ? (danger ? 'bg-red-950/50 text-red-200' : 'bg-emerald-950/40 text-emerald-200') : 'bg-slate-950/60 text-slate-400'
    }`;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Cpu className="h-5 w-5 text-orange-400" />
          <h2 className="text-lg font-bold text-white">Hardware Integration Panel</h2>
          <span className="rounded-full border border-sky-500/40 bg-sky-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-300">ESP32: Simulation Mode</span>
        </div>

        <div className="space-y-2">
          <div className={rowCls(s1, true)}>
            <span className="flex items-center gap-2"><Gauge className="h-4 w-4" /> Sensor 1 (curb side ultrasonic)</span>
            <span className="font-bold">{s1 ? 'TRIGGERED' : 'Idle'}</span>
          </div>
          <div className={rowCls(s2, true)}>
            <span className="flex items-center gap-2"><Gauge className="h-4 w-4" /> Sensor 2 (road side ultrasonic)</span>
            <span className="font-bold">{s2 ? 'TRIGGERED' : 'Idle'}</span>
          </div>
          <div className={rowCls(true)}>
            <span className="flex items-center gap-2"><Monitor className="h-4 w-4" /> LCD 16x2</span>
            <span className="font-mono text-xs">{lcdMsg}</span>
          </div>
          <div className={rowCls(s1 || s2, true)}>
            <span className="flex items-center gap-2"><Lightbulb className="h-4 w-4" /> Red LED (danger)</span>
            <span className="font-bold">{s1 || s2 ? 'ON' : 'off'}</span>
          </div>
          <div className={rowCls(!s1 && !s2)}>
            <span className="flex items-center gap-2"><Lightbulb className="h-4 w-4" /> Green LED (clear)</span>
            <span className="font-bold">{!s1 && !s2 ? 'ON' : 'off'}</span>
          </div>
          <div className={rowCls(s1 && s2, true)}>
            <span className="flex items-center gap-2"><Volume2 className="h-4 w-4" /> Buzzer</span>
            <span className="font-bold">{s1 && s2 ? 'SOUNDING' : 'Silent'}</span>
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Simulation mode: no physical ESP32 is connected. Triggering a sensor sends a reading into the
          same detection pipeline the real hardware would use.
        </p>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
        <h3 className="mb-3 flex items-center gap-2 font-bold text-white"><Zap className="h-4 w-4 text-orange-400" /> Hardware event simulator</h3>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => toggleSensor('s1')} className={`rounded-lg border px-3 py-2.5 text-sm font-bold transition-colors ${s1 ? 'border-red-500/60 bg-red-600/20 text-red-200' : 'border-slate-700 bg-slate-950/60 text-slate-200 hover:border-slate-500'}`}>
            {s1 ? 'Release' : 'Trigger'} sensor 1
          </button>
          <button onClick={() => toggleSensor('s2')} className={`rounded-lg border px-3 py-2.5 text-sm font-bold transition-colors ${s2 ? 'border-red-500/60 bg-red-600/20 text-red-200' : 'border-slate-700 bg-slate-950/60 text-slate-200 hover:border-slate-500'}`}>
            {s2 ? 'Release' : 'Trigger'} sensor 2
          </button>
        </div>

        <h3 className="mb-3 mt-5 flex items-center gap-2 font-bold text-white"><Footprints className="h-4 w-4 text-orange-400" /> Software detection scenarios</h3>
        <div className="space-y-2">
          {sim.softScenarios.map((sc) => (
            <button
              key={sc.id}
              onClick={() => sim.detect(sc.id, 'SafeStop crossing zone - ' + sim.city.name, 'software-sim')}
              className="flex w-full items-center justify-between rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 text-left text-sm transition-colors hover:border-slate-600"
            >
              <span className="text-slate-200">{sc.label}</span>
              <span className={`ml-2 shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase ${SEV_BADGE[sc.severity]}`}>{sc.severity}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Every trigger creates a real detection event, feeds the driver alert queue and updates the admin analytics.
        </p>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 lg:col-span-2">
        <h3 className="mb-3 flex items-center gap-2 font-bold text-white"><Radio className="h-4 w-4 text-orange-400" /> Detection event feed</h3>
        {sim.events.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-700 px-3 py-6 text-center text-sm text-slate-500">
            No detection events yet. Trigger a sensor or a scenario above.
          </p>
        ) : (
          <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
            {sim.events.slice(0, 12).map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-950/60 px-3 py-2 text-sm">
                <span className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${SEV_DOT[e.severity]}`} />
                  <ShieldAlert className={`h-4 w-4 ${e.severity === 'critical' ? 'text-red-400' : e.severity === 'caution' ? 'text-yellow-400' : 'text-emerald-400'}`} />
                  <span className="text-slate-200">{e.label}</span>
                  <span className="rounded bg-slate-800 px-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">{e.source}</span>
                </span>
                <span className="text-xs text-slate-500">{e.location} - {formatTime(e.timestamp)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
