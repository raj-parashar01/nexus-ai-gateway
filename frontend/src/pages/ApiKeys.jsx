import { useEffect, useState } from 'react';
import { Plus, Copy, Check, Trash2, Power } from 'lucide-react';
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
    loadKeys();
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
        <h2 className="text-xl font-bold text-white">API Keys & Rate Limit Policies</h2>
        <p className="text-sm text-slate-400">Keys are SHA-256 hashed at rest with per-key Redis sliding-window limits.</p>
      </div>

      {/* Create Key Form */}
      <form onSubmit={handleCreate} className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row gap-4 items-end">
        <div className="flex-1 w-full">
          <label className="block text-xs text-slate-400 mb-1">Key Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Production Chatbot"
            className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white"
          />
        </div>
        <div className="w-full sm:w-48">
          <label className="block text-xs text-slate-400 mb-1">Rate Limit (Req / Min)</label>
          <input
            type="number"
            min={1}
            max={5000}
            required
            value={rpm}
            onChange={(e) => setRpm(e.target.value)}
            className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white"
          />
        </div>
        <button
          type="submit"
          className="w-full sm:w-auto px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg flex items-center justify-center gap-2 transition"
        >
          <Plus className="w-4 h-4" /> Generate Key
        </button>
      </form>

      {/* One-time Secret Key Banner */}
      {newlyCreatedKey && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 space-y-2">
          <div className="text-xs font-semibold text-emerald-400">
            Save this secret key now — it will never be shown again!
          </div>
          <div className="flex items-center justify-between gap-3 bg-slate-950 px-3.5 py-2.5 rounded-lg border border-slate-800">
            <code className="text-sm text-emerald-300 font-mono break-all">{newlyCreatedKey}</code>
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded text-xs text-white flex items-center gap-1.5 shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      )}

      {/* Keys List */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-950/60 text-xs text-slate-400 uppercase">
            <tr>
              <th className="px-6 py-3">Name</th>
              <th className="px-6 py-3">Prefix</th>
              <th className="px-6 py-3">Sliding Limit</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {keys.map((k) => (
              <tr key={k.id}>
                <td className="px-6 py-3.5 font-medium text-white">{k.name}</td>
                <td className="px-6 py-3.5 font-mono text-xs text-slate-400">{k.key_prefix}</td>
                <td className="px-6 py-3.5 text-indigo-400 font-medium">{k.rate_limit_rpm} RPM</td>
                <td className="px-6 py-3.5">
                  <span className={`px-2 py-0.5 text-xs rounded ${k.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                    {k.is_active ? 'Active' : 'Disabled'}
                  </span>
                </td>
                <td className="px-6 py-3.5 text-right space-x-2">
                  <button
                    onClick={() => toggleStatus(k.id)}
                    className="p-1.5 text-slate-400 hover:text-amber-400 rounded hover:bg-slate-800"
                    title="Toggle Active/Disabled"
                  >
                    <Power className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteKey(k.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-400 rounded hover:bg-slate-800"
                    title="Revoke Key"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}