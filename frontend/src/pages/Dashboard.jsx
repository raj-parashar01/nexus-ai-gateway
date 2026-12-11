import { useEffect, useState } from 'react';
import { Activity, ShieldAlert, Cpu, Zap, RefreshCw } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import api from '../services/api';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchSummary = async () => {
    try {
      const res = await api.get('/analytics/summary');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
    const interval = setInterval(fetchSummary, 5000); // Live auto-refresh every 5s
    return () => clearInterval(interval);
  }, []);

  if (loading || !data) {
    return <div className="p-8 text-slate-400 text-center">Loading real-time telemetry...</div>;
  }

  const { kpis, timeline, recent_logs } = data;

  const stats = [
    { label: 'Total Gateway Requests', value: kpis.total_requests, icon: Activity, color: 'text-indigo-400' },
    { label: 'Rate-Limited (429 Blocked)', value: kpis.blocked_requests, icon: ShieldAlert, color: 'text-rose-400' },
    { label: 'Total Tokens Processed', value: kpis.total_tokens.toLocaleString(), icon: Cpu, color: 'text-emerald-400' },
    { label: 'Avg Edge Latency', value: `${kpis.avg_latency_ms} ms`, icon: Zap, color: 'text-amber-400' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Real-Time Gateway Telemetry</h2>
          <p className="text-sm text-slate-400">Auto-syncing live traffic, token consumption & sliding-window blocks</p>
        </div>
        <button
          onClick={fetchSummary}
          className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs text-slate-300 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="bg-slate-900/80 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-slate-400">{s.label}</span>
                <Icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <div className="text-2xl font-bold text-white">{s.value}</div>
            </div>
          );
        })}
      </div>

      {/* Traffic & Rate-Limit Chart */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6">
        <h3 className="text-sm font-semibold text-white mb-4">Traffic vs. Blocked Requests (Last 24h)</h3>
        <div className="h-64">
          {timeline.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-500">
              No traffic yet. Send a test request in Gateway Playground!
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeline}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff' }}
                />
                <Area type="monotone" dataKey="requests" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} name="Allowed Requests" />
                <Area type="monotone" dataKey="blocked" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.25} name="429 Blocked" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Live Request Stream Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800">
          <h3 className="text-sm font-semibold text-white">Recent Gateway Logs</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950/60 text-xs text-slate-400 uppercase">
              <tr>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">API Key</th>
                <th className="px-6 py-3">Model</th>
                <th className="px-6 py-3">Tokens</th>
                <th className="px-6 py-3">Latency</th>
                <th className="px-6 py-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {recent_logs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-500">
                    No gateway calls recorded yet.
                  </td>
                </tr>
              ) : (
                recent_logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/30">
                    <td className="px-6 py-3">
                      <span
                        className={`px-2 py-0.5 text-xs font-mono rounded ${
                          log.status_code === 200
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {log.status_code} {log.status_code === 200 ? 'OK' : 'LIMIT'}
                      </span>
                    </td>
                    <td className="px-6 py-3 font-medium text-slate-200">{log.key_name}</td>
                    <td className="px-6 py-3 font-mono text-xs text-slate-400">{log.model}</td>
                    <td className="px-6 py-3 text-slate-300">{log.tokens}</td>
                    <td className="px-6 py-3 text-slate-400">{log.latency_ms} ms</td>
                    <td className="px-6 py-3 text-xs text-slate-500">
                      {new Date(log.created_at).toLocaleTimeString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}