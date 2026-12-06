import { useState } from 'react';
import { api } from './api';
import { encryptRecord } from './crypto';
import { useAuth } from './AuthContext';
import { toast } from 'react-toastify';
import { LockKeyhole, Eye, EyeOff, Save } from 'lucide-react';

export default function Home() {
  const { key } = useAuth();
  const [website, setWebsite] = useState('');
  const [url, setUrl] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!key) {
      return toast.error('Unlock your vault again by signing in');
    }
    setBusy(true);
    try {
      const encrypted = await encryptRecord(
        { website, url, username, password },
        key
      );
      await api('/api/vault', {
        method: 'POST',
        body: JSON.stringify(encrypted),
      });
      toast.success('Encrypted password saved');
      setWebsite('');
      setUrl('');
      setUsername('');
      setPassword('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-white">
      <div className="mx-auto max-w-4xl">
        <div className="mb-9 text-center">
          <p className="text-xs font-bold tracking-[.25em] text-blue-400">
            YOUR PRIVATE SPACE
          </p>
          <h1 className="mt-3 text-4xl font-bold sm:text-5xl">
            Your passwords, protected.
          </h1>
          <p className="mt-4 text-slate-400">
            Add a login to your encrypted personal vault.
          </p>
        </div>

        <form
          onSubmit={submit}
          className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl sm:p-9"
        >
          <div className="mb-7 flex items-center gap-3">
            <span className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
              <LockKeyhole />
            </span>
            <div>
              <h2 className="text-xl font-semibold">Add a new login</h2>
              <p className="text-sm text-slate-400">
                Only your account can access these records.
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {[
              ['Website name', website, setWebsite, 'e.g. Instagram', 'text'],
              ['Website URL', url, setUrl, 'https://example.com', 'url'],
              ['Username / Email', username, setUsername, 'you@example.com', 'text'],
            ].map(([label, val, setter, placeholder, type]) => (
              <label key={label} className="text-sm text-slate-300">
                {label}
                <input
                  required
                  type={type}
                  value={val}
                  onChange={(e) => setter(e.target.value)}
                  placeholder={placeholder}
                  className="field mt-2"
                />
              </label>
            ))}

            <label className="text-sm text-slate-300">
              Password
              <div className="relative mt-2">
                <input
                  required
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Account password"
                  className="field pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? 'Hide password' : 'Show password'}
                  className="absolute right-4 top-3.5 text-slate-400 hover:text-slate-200"
                >
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>
          </div>

          <button
            disabled={busy}
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 font-semibold hover:bg-blue-500 disabled:opacity-50"
          >
            <Save size={18} />
            {busy ? 'Encrypting and saving…' : 'Save to my vault'}
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5 text-sm text-emerald-200">
          🔐 End-to-end encryption: each entry is encrypted in your browser with
          AES-256-GCM before being sent to the API.
        </div>
      </div>
    </main>
  );
}
