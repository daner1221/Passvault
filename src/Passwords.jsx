import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import { decryptRecord, encryptRecord } from './crypto';
import { useAuth } from './AuthContext';
import { toast } from 'react-toastify';
import {
  Copy,
  Trash2,
  Eye,
  EyeOff,
  Search,
  ExternalLink,
  Pencil,
  Save,
  X,
} from 'lucide-react';

function safeUrl(raw) {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
      ? parsed.href
      : null;
  } catch {
    return null;
  }
}

export default function Passwords() {
  const { key } = useAuth();
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState('');
  const [visible, setVisible] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [showEditPassword, setShowEditPassword] = useState(false);

  const load = useCallback(async () => {
    if (!key) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const rows = await api('/api/vault');
      const decoded = await Promise.all(
        rows.map(async (r) => ({
          ...(await decryptRecord(r, key)),
          _id: r._id,
          createdAt: r.createdAt,
        }))
      );
      setItems(decoded);
    } catch (err) {
      toast.error(
        err.message.includes('decrypt')
          ? 'Could not unlock vault. Sign out and sign in with your master password.'
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }, [key]);

  useEffect(() => {
    load();
  }, [load]);

  async function remove(id) {
    if (!confirm('Delete this saved login?')) return;
    setBusyId(id);
    try {
      await api(`/api/vault/${id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((x) => x._id !== id));
      toast.success('Deleted');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function saveEdit(e) {
    e.preventDefault();
    if (!key || !editing) return;
    setBusyId(editing._id);
    try {
      const payload = {
        website: editing.website,
        url: editing.url,
        username: editing.username,
        password: editing.password,
      };
      const encrypted = await encryptRecord(payload, key);
      await api(`/api/vault/${editing._id}`, {
        method: 'PUT',
        body: JSON.stringify(encrypted),
      });
      setItems((prev) =>
        prev.map((x) => (x._id === editing._id ? { ...x, ...payload } : x))
      );
      setEditing(null);
      setShowEditPassword(false);
      toast.success('Updated encrypted login');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Copied to clipboard');
    } catch {
      toast.error('Clipboard access unavailable');
    }
  }

  const filtered = items.filter((x) =>
    `${x.website} ${x.username}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-widest text-blue-400">
              PRIVATE VAULT
            </p>
            <h1 className="mt-2 text-4xl font-bold">Saved passwords</h1>
            <p className="mt-2 text-slate-400">
              {items.length} encrypted {items.length === 1 ? 'login' : 'logins'}
            </p>
          </div>

          <div className="relative w-full sm:max-w-sm">
            <Search
              className="absolute left-3 top-3.5 text-slate-500"
              size={18}
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search website or username"
              className="field pl-10"
            />
          </div>
        </div>

        {loading ? (
          <p className="text-slate-400">Unlocking your vault…</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 p-14 text-center text-slate-400">
            {query
              ? 'No matching logins.'
              : 'Your vault is empty. Add your first login.'}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((x) => {
              const href = safeUrl(x.url);
              const isBusy = busyId === x._id;
              return (
                <article
                  key={x._id}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate text-lg font-semibold">
                        {x.website}
                      </h2>
                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-flex max-w-full items-center gap-1 truncate text-xs text-blue-400 hover:underline"
                        >
                          <span className="truncate">{x.url}</span>
                          <ExternalLink size={12} className="shrink-0" />
                        </a>
                      ) : (
                        <p className="mt-1 truncate text-xs text-slate-400">
                          {x.url}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        onClick={() => {
                          setEditing({ ...x });
                          setShowEditPassword(false);
                        }}
                        disabled={isBusy}
                        aria-label={`Edit ${x.website}`}
                        className="rounded-lg p-2 text-slate-300 hover:bg-white/10 disabled:opacity-50"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => remove(x._id)}
                        disabled={isBusy}
                        aria-label={`Delete ${x.website}`}
                        className="rounded-lg p-2 text-red-300 hover:bg-red-500/10 disabled:opacity-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3 text-sm">
                    <div>
                      <p className="text-xs text-slate-500">USERNAME</p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <span className="break-all">{x.username}</span>
                        <button
                          onClick={() => copy(x.username)}
                          aria-label="Copy username"
                          className="shrink-0 text-slate-300 hover:text-white"
                        >
                          <Copy size={15} />
                        </button>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">PASSWORD</p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <span className="break-all">
                          {visible[x._id] ? x.password : '••••••••••••'}
                        </span>
                        <div className="flex shrink-0 gap-3">
                          <button
                            onClick={() =>
                              setVisible((v) => ({ ...v, [x._id]: !v[x._id] }))
                            }
                            aria-label={
                              visible[x._id] ? 'Hide password' : 'Show password'
                            }
                            className="text-slate-300 hover:text-white"
                          >
                            {visible[x._id] ? (
                              <EyeOff size={16} />
                            ) : (
                              <Eye size={16} />
                            )}
                          </button>
                          <button
                            onClick={() => copy(x.password)}
                            aria-label="Copy password"
                            className="text-slate-300 hover:text-white"
                          >
                            <Copy size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-dialog-title"
        >
          <form
            onSubmit={saveEdit}
            className="w-full max-w-lg rounded-3xl border border-white/10 bg-slate-900 p-6 shadow-2xl sm:p-8"
          >
            <div className="mb-6 flex items-center justify-between">
              <h2 id="edit-dialog-title" className="text-xl font-semibold">
                Edit login
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close edit dialog"
                className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <label className="block text-sm text-slate-300">
                Website name
                <input
                  required
                  type="text"
                  value={editing.website}
                  onChange={(e) =>
                    setEditing((prev) => ({ ...prev, website: e.target.value }))
                  }
                  className="field mt-2"
                />
              </label>

              <label className="block text-sm text-slate-300">
                Website URL
                <input
                  required
                  type="url"
                  value={editing.url}
                  onChange={(e) =>
                    setEditing((prev) => ({ ...prev, url: e.target.value }))
                  }
                  className="field mt-2"
                />
              </label>

              <label className="block text-sm text-slate-300">
                Username / Email
                <input
                  required
                  type="text"
                  value={editing.username}
                  onChange={(e) =>
                    setEditing((prev) => ({ ...prev, username: e.target.value }))
                  }
                  className="field mt-2"
                />
              </label>

              <label className="block text-sm text-slate-300">
                Password
                <div className="relative mt-2">
                  <input
                    required
                    type={showEditPassword ? 'text' : 'password'}
                    value={editing.password}
                    onChange={(e) =>
                      setEditing((prev) => ({
                        ...prev,
                        password: e.target.value,
                      }))
                    }
                    className="field pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEditPassword((v) => !v)}
                    aria-label={
                      showEditPassword ? 'Hide password' : 'Show password'
                    }
                    className="absolute right-4 top-3.5 text-slate-400 hover:text-slate-200"
                  >
                    {showEditPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                disabled={busyId === editing._id}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold hover:bg-blue-500 disabled:opacity-50"
              >
                <Save size={16} />
                {busyId === editing._id ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
