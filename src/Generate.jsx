import { useState } from 'react';
import { Copy, RefreshCw, ShieldCheck } from 'lucide-react';
import { toast } from 'react-toastify';

export default function Generate() {
  const [length, setLength] = useState(20);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [password, setPassword] = useState('');

  function generate() {
    const chars =
      (lower ? 'abcdefghijklmnopqrstuvwxyz' : '') +
      (upper ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : '') +
      (numbers ? '0123456789' : '') +
      (symbols ? '!@#$%^&*()-_=+[]{}?' : '');

    if (!chars) {
      return toast.error('Select at least one character type');
    }
    const bytes = crypto.getRandomValues(new Uint8Array(length));
    setPassword([...bytes].map((b) => chars[b % chars.length]).join(''));
  }

  async function copyPassword() {
    try {
      await navigator.clipboard.writeText(password);
      toast.success('Copied');
    } catch {
      toast.error('Clipboard access unavailable');
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-white">
      <div className="mx-auto max-w-2xl rounded-3xl border border-white/10 bg-white/5 p-7 sm:p-9">
        <ShieldCheck className="mb-4 text-emerald-400" size={36} />
        <h1 className="text-3xl font-bold">Password generator</h1>
        <p className="mt-2 text-slate-400">
          Create strong, unique passwords for every account.
        </p>

        <div className="mt-8">
          <div className="flex justify-between text-sm">
            <label htmlFor="pw-length">Password length</label>
            <b>{length}</b>
          </div>
          <input
            id="pw-length"
            type="range"
            min="8"
            max="64"
            value={length}
            onChange={(e) => setLength(+e.target.value)}
            className="mt-3 w-full accent-blue-500"
          />
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {[
            ['Uppercase letters', upper, setUpper],
            ['Lowercase letters', lower, setLower],
            ['Numbers', numbers, setNumbers],
            ['Symbols', symbols, setSymbols],
          ].map(([label, checked, setter]) => (
            <label
              key={label}
              className="flex items-center gap-3 rounded-xl border border-white/10 p-4"
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => setter(e.target.checked)}
                className="accent-blue-500"
              />
              {label}
            </label>
          ))}
        </div>

        <button
          onClick={generate}
          className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold hover:bg-blue-500"
        >
          <RefreshCw size={18} />
          Generate password
        </button>

        {password && (
          <div className="mt-5 flex items-center gap-3 rounded-xl border border-white/10 bg-slate-900 p-4">
            <code className="min-w-0 flex-1 break-all text-emerald-300">
              {password}
            </code>
            <button
              onClick={copyPassword}
              aria-label="Copy generated password"
              className="text-slate-300 hover:text-white"
            >
              <Copy />
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
