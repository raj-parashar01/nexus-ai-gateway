import { useEffect, useState } from 'react';
import { Plus, Copy, Check, Trash2, Power, KeyRound, ShieldCheck } from 'lucide-react';
import api from '../services/api';

export default function ApiKeys() {
  const [keys, setKeys] = useState([]);
  const [name, setName] = useState('');
  const [rpm, setRpm] = useState(5);
  const [newlyCreatedKey, setNewlyCreatedKey] = useState(null);
  const [copied, setCopied] = useState(false);

  const loadKeys = async () => {
    const res = await api.get('/keys/');
    setKeys(res.data);
  };

  useEffect(() => {
    const timer = setTimeout(loadKeys, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const res = await api.post('/keys/', { name, rate_limit_rpm: Number(rpm) });
    setNewlyCreatedKey(res.data.raw_key);
    setName('');
    loadKeys();
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(newlyCreatedKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleStatus = async (id) => {
    await api.patch(`/keys/${id}/toggle`);
    loadKeys();
  };

  const deleteKey = async (id) => {
    await api.delete(`/keys/${id}`);
    loadKeys();
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-2">Access control</p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-white">API keys</h2>
            <p className="mt-2 text-sm text-slate-400">Create and manage credentials for your applications.</p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-slate-700/60 bg-slate-900/60 px-3 py-2 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 text-emerald-300" /> SHA-256 encrypted at rest
          </div>
        </div>
      </div>

      <form onSubmit={handleCreate} className="surface p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-400/10 text-indigo-300"><Plus className="h-4 w-4" /></span>
          <div>
            <h3 className="text-sm font-semibold text-slate-100">Create a new key</h3>
            <p className="mt-0.5 text-xs text-slate-500">Set a name and a per-minute request limit.</p>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-[1fr_220px_auto] md:items-end">
          <div>
            <label htmlFor="key-name" className="mb-2 block text-xs font-medium text-slate-400">Key name</label>
            <input id="key-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Production app" className="field text-sm" />
          </div>
          <div>
            <label htmlFor="key-rpm" className="mb-2 block text-xs font-medium text-slate-400">Rate limit <span className="text-slate-600">(requests/min)</span></label>
            <input id="key-rpm" type="number" min={1} max={5000} required value={rpm} onChange={(e) => setRpm(e.target.value)} className="field text-sm" />
          </div>
          <button type="submit" className="primary-button min-h-[42px]"><Plus className="h-4 w-4" /> Generate key</button>
        </div>
      </form>

      {newlyCreatedKey && (
        <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.05] p-5 sm:p-6">
          <div className="mb-3 flex items-start gap-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-emerald-400/10 text-emerald-300"><KeyRound className="h-4 w-4" /></span>
            <div>
              <p className="text-sm font-semibold text-emerald-200">Your new API key is ready</p>
              <p className="mt-1 text-xs text-emerald-100/60">Copy it now and store it somewhere safe. It won’t be shown again.</p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-300/10 bg-[#080d12]/80 px-3 py-2.5">
            <code className="min-w-0 break-all font-mono text-xs text-emerald-200 sm:text-sm">{newlyCreatedKey}</code>
            <button type="button" onClick={handleCopy} className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-700">
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      )}

      <div className="surface overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-700/40 px-5 py-4 sm:px-6">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">Your credentials</h3>
            <p className="mt-1 text-xs text-slate-500">{keys.length} {keys.length === 1 ? 'key' : 'keys'} configured</p>
          </div>
          <KeyRound className="h-4 w-4 text-slate-500" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[660px] text-left text-xs">
            <thead className="text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium sm:px-6">Name</th>
                <th className="px-5 py-3 font-medium">Key prefix</th>
                <th className="px-5 py-3 font-medium">Limit</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium sm:px-6">Actions</th>
              </tr>
            </thead>
            <tbody>
              {keys.length === 0 ? (
                <tr><td colSpan="5" className="table-row px-6 py-12 text-center">
                  <KeyRound className="mx-auto mb-2 h-5 w-5 text-slate-600" />
                  <p className="text-sm text-slate-400">No API keys yet</p>
                  <p className="mt-1 text-xs text-slate-600">Create a key above to connect your first application.</p>
                </td></tr>
              ) : keys.map((key) => (
                <tr key={key.id} className="table-row">
                  <td className="px-5 py-3.5 font-medium text-slate-200 sm:px-6">{key.name}</td>
                  <td className="px-5 py-3.5 font-mono text-slate-400">{key.key_prefix}</td>
                  <td className="px-5 py-3.5 text-indigo-200">{key.rate_limit_rpm} <span className="text-slate-500">RPM</span></td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] ${key.is_active ? 'border-emerald-400/15 bg-emerald-400/[0.07] text-emerald-300' : 'border-slate-600/30 bg-slate-700/20 text-slate-400'}`}>
                      <i className={`h-1.5 w-1.5 rounded-full ${key.is_active ? 'bg-emerald-400' : 'bg-slate-500'}`} /> {key.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right sm:px-6">
                    <div className="inline-flex items-center gap-1">
                      <button type="button" onClick={() => toggleStatus(key.id)} className="rounded-lg p-2 text-slate-500 transition hover:bg-amber-400/10 hover:text-amber-300" title={key.is_active ? 'Disable key' : 'Enable key'} aria-label={key.is_active ? 'Disable key' : 'Enable key'}>
                        <Power className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => deleteKey(key.id)} className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-400/10 hover:text-rose-300" title="Revoke key" aria-label="Revoke key">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
