import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { Eye, EyeOff, LockKeyhole, ShieldCheck } from 'lucide-react';

export default function Auth({ mode = 'login' }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login, register, unlock, user } = useAuth();
  const nav = useNavigate();

  const signup = mode === 'register';
  const isUnlock = mode === 'unlock';

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isUnlock) {
        await unlock(password);
      } else {
        await (signup ? register : login)(email, password);
      }
      nav('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-white grid place-items-center">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-8 flex items-center justify-center gap-3 text-2xl font-bold"
        >
          <span className="rounded-xl bg-blue-600 p-3">
            <LockKeyhole />
          </span>
          PassVault
        </Link>

        <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl sm:p-8">
          <div className="mb-7 text-center">
            <ShieldCheck className="mx-auto mb-3 text-emerald-400" size={34} />
            <h1 className="text-3xl font-bold">
              {signup
                ? 'Create your vault'
                : isUnlock
                  ? 'Unlock your vault'
                  : 'Welcome back'}
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              {signup
                ? 'One account. Your own encrypted vault.'
                : isUnlock
                  ? 'Enter your master password to decrypt your vault on this device.'
                  : 'Sign in to unlock your passwords.'}
            </p>
          </div>

          <form onSubmit={submit} className="space-y-5">
            <label className="block text-sm text-slate-300">
              Email address
              <input
                required
                type="email"
                autoComplete="email"
                disabled={isUnlock}
                value={isUnlock ? user?.email || '' : email}
                onChange={(e) => setEmail(e.target.value)}
                className="field mt-2 disabled:opacity-60"
                placeholder="you@example.com"
              />
            </label>

            <label className="block text-sm text-slate-300">
              Master password
              <div className="relative mt-2">
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={signup ? 'new-password' : 'current-password'}
                  minLength={signup ? 12 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="field pr-12"
                  placeholder={
                    signup ? 'At least 12 characters' : 'Your master password'
                  }
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-4 top-3.5 text-slate-400 hover:text-slate-200"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>

            {signup && (
              <p className="text-xs leading-5 text-amber-300">
                Your master password encrypts your vault. It cannot be recovered
                if you forget it. Use a unique password and keep a secure
                backup.
              </p>
            )}

            {error && (
              <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </p>
            )}

            <button
              disabled={busy}
              className="w-full rounded-xl bg-blue-600 py-3 font-semibold transition hover:bg-blue-500 disabled:opacity-50"
            >
              {busy
                ? 'Please wait…'
                : signup
                  ? 'Create account'
                  : isUnlock
                    ? 'Unlock vault'
                    : 'Sign in'}
            </button>
          </form>

          {!isUnlock && (
            <p className="mt-6 text-center text-sm text-slate-400">
              {signup ? 'Already have an account?' : 'New to PassVault?'}{' '}
              <Link
                className="font-semibold text-blue-400 hover:text-blue-300"
                to={signup ? '/login' : '/register'}
              >
                {signup ? 'Sign in' : 'Create account'}
              </Link>
            </p>
          )}
        </section>

        <p className="mt-5 text-center text-xs text-slate-600">
          Your saved entries are encrypted in your browser before they reach the
          server.
        </p>
      </div>
    </main>
  );
}
