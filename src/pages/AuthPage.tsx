import { useState } from 'react';
import { Bus, LogIn, UserPlus, Info } from 'lucide-react';
import { authenticate, registerPassenger, DEMO_ACCOUNTS } from '@/auth/auth';
import type { SessionUser } from '@/sim/types';

interface Props {
  mode: 'login' | 'register';
  onAuthed: (user: SessionUser) => void;
  onBack: () => void;
  onSwitch: (mode: 'login' | 'register') => void;
}

export default function AuthPage({ mode, onAuthed, onBack, onSwitch }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    if (mode === 'register') {
      if (username.trim().length < 3) {
        setError('Please enter a display name of at least 3 characters.');
        return;
      }
      onAuthed(registerPassenger(username));
      return;
    }
    const user = authenticate(username, password);
    if (!user) {
      setError('Invalid credentials. Use one of the demo accounts listed below.');
      return;
    }
    onAuthed(user);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100">
      <div className="w-full max-w-md">
        <button onClick={onBack} className="mb-6 flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200">
          <Bus className="h-4 w-4" /> Back to SafeStop home
        </button>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500 text-slate-950">
              <Bus className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">{mode === 'login' ? 'Sign in' : 'Create passenger account'}</h1>
              <p className="text-xs text-slate-400">Passenger, driver and administrator roles</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm text-slate-300">{mode === 'register' ? 'Display name' : 'Username'}</label>
              <input
                value={username}
                onChange={(e) => { setUsername(e.target.value); setError(null); }}
                className="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2.5 text-sm text-white outline-none focus:border-orange-400"
                placeholder={mode === 'register' ? 'e.g. Priya' : 'passenger / driver / admin'}
              />
            </div>
            {mode === 'login' && (
              <div>
                <label className="mb-1 block text-sm text-slate-300">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(null); }}
                  onKeyDown={(e) => e.key === 'Enter' && submit()}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2.5 text-sm text-white outline-none focus:border-orange-400"
                  placeholder="pass123 / drive123 / admin123"
                />
              </div>
            )}
            {error && <p className="rounded-lg border border-red-500/50 bg-red-950/50 px-3 py-2 text-sm text-red-300">{error}</p>}
            <button
              onClick={submit}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 font-semibold text-slate-950 transition-colors hover:bg-orange-400"
            >
              {mode === 'login' ? <><LogIn className="h-4 w-4" /> Sign in</> : <><UserPlus className="h-4 w-4" /> Create account</>}
            </button>
          </div>

          {mode === 'login' ? (
            <>
              <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <Info className="h-3.5 w-3.5" /> Demo accounts (no backend auth)
                </p>
                <ul className="space-y-1 text-sm text-slate-300">
                  {DEMO_ACCOUNTS.map((a) => (
                    <li key={a.username} className="flex justify-between">
                      <span className="capitalize text-slate-200">{a.role}</span>
                      <span className="font-mono text-xs text-slate-400">{a.username} / {a.password}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {DEMO_ACCOUNTS.map((a) => (
                    <button
                      key={a.username}
                      onClick={() => { setUsername(a.username); setPassword(a.password); setError(null); }}
                      className="rounded-lg border border-slate-700 px-2 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800"
                    >
                      Use {a.role}
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-4 text-center text-sm text-slate-400">
                New passenger?{' '}
                <button onClick={() => onSwitch('register')} className="font-semibold text-orange-400 hover:underline">
                  Sign up
                </button>
              </p>
            </>
          ) : (
            <p className="mt-4 text-center text-sm text-slate-400">
              Already registered?{' '}
              <button onClick={() => onSwitch('login')} className="font-semibold text-orange-400 hover:underline">
                Sign in
              </button>
            </p>
          )}
        </div>
        <p className="mt-4 text-center text-xs text-slate-600">
          Prototype authentication with demo accounts - sessions persist in this browser.
        </p>
      </div>
    </div>
  );
}
