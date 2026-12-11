import { useEffect, useState } from 'react';
import { Activity, ShieldAlert, Cpu, Zap, RefreshCw, ArrowUpRight, CircleDot } from 'lucide-react';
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
    const initialLoad = setTimeout(fetchSummary, 0);
    const interval = setInterval(fetchSummary, 5000);
    return () => {
      clearTimeout(initialLoad);
      clearInterval(interval);
    };
  }, []);

  if (loading || !data) {
    return (
      <div className="surface grid min-h-64 place-items-center p-8 text-center">
        <div>
          <div className="mx-auto mb-4 grid h-11 w-11 place-items-center rounded-xl border border-indigo-400/15 bg-indigo-400/[0.08] text-indigo-300">
            <Activity className="h-5 w-5 animate-pulse" />
          </div>
          <p className="text-sm font-medium text-slate-200">Connecting to your gateway</p>
          <p className="mt-1 text-xs text-slate-500">Loading real-time telemetry…</p>
        </div>
      </div>
    );
  }

  const { kpis, timeline, recent_logs } = data;
  const stats = [
    { label: 'Total requests', value: kpis.total_requests.toLocaleString(), detail: 'Gateway traffic', icon: Activity, color: 'text-indigo-300', bg: 'bg-indigo-400/10' },
    { label: 'Rate limited', value: kpis.blocked_requests.toLocaleString(), detail: 'Requests blocked', icon: ShieldAlert, color: 'text-rose-300', bg: 'bg-rose-400/10' },
    { label: 'Tokens processed', value: kpis.total_tokens.toLocaleString(), detail: 'Across all requests', icon: Cpu, color: 'text-cyan-300', bg: 'bg-cyan-400/10' },
    { label: 'Avg. latency', value: `${kpis.avg_latency_ms} ms`, detail: 'Edge response time', icon: Zap, color: 'text-amber-300', bg: 'bg-amber-400/10' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Live telemetry</p>
          <h2 className="text-2xl font-semibold tracking-tight text-white">Your gateway at a glance</h2>
          <p className="mt-2 text-sm text-slate-400">Monitor traffic, rate limits, and performance in real time.</p>
        </div>
        <button onClick={fetchSummary} className="inline-flex items-center gap-2 rounded-lg border border-slate-700/70 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:text-white">
          <RefreshCw className="h-3.5 w-3.5" /> Refresh data
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="surface p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-400">{stat.label}</p>
                  <p className="mt-3 text-[27px] font-semibold tracking-tight text-white">{stat.value}</p>
                </div>
                <span className={`grid h-9 w-9 place-items-center rounded-lg ${stat.bg} ${stat.color}`}>
                  <Icon className="h-[17px] w-[17px]" />
                </span>
              </div>
              <div className="mt-4 flex items-center gap-1.5 border-t border-slate-700/40 pt-3 text-[11px] text-slate-500">
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-500" />
                {stat.detail}
              </div>
            </div>
          );
        })}
      </div>

      <div className="surface overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/40 px-5 py-4 sm:px-6">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">Request volume</h3>
            <p className="mt-1 text-xs text-slate-500">Allowed traffic and rate-limited requests · last 24 hours</p>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-indigo-400" /> Allowed</span>
            <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-rose-400" /> Blocked</span>
          </div>
        </div>
        <div className="h-72 px-2 pb-3 pt-5 sm:px-5">
          {timeline.length === 0 ? (
            <div className="grid h-full place-items-center text-center">
              <div>
                <Activity className="mx-auto mb-2 h-5 w-5 text-slate-600" />
                <p className="text-sm text-slate-400">No traffic yet</p>
                <p className="mt-1 text-xs text-slate-600">Send a test request from the Playground to see activity.</p>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeline} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="allowedGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#818cf8" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#818cf8" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="blockedGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fb7185" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#fb7185" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 5" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: '#111621', border: '1px solid #293244', borderRadius: 10, color: '#fff', fontSize: 12 }} />
                <Area type="monotone" dataKey="requests" stroke="#818cf8" strokeWidth={2} fill="url(#allowedGradient)" name="Allowed requests" />
                <Area type="monotone" dataKey="blocked" stroke="#fb7185" strokeWidth={2} fill="url(#blockedGradient)" name="Blocked requests" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="surface overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-700/40 px-5 py-4 sm:px-6">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">Recent requests</h3>
            <p className="mt-1 text-xs text-slate-500">The latest activity flowing through your gateway</p>
          </div>
          <span className="flex items-center gap-1.5 text-[11px] text-emerald-300"><CircleDot className="h-3 w-3" /> Live</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead className="text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium sm:px-6">Status</th>
                <th className="px-5 py-3 font-medium">API key</th>
                <th className="px-5 py-3 font-medium">Model</th>
                <th className="px-5 py-3 font-medium">Tokens</th>
                <th className="px-5 py-3 font-medium">Latency</th>
                <th className="px-5 py-3 font-medium">Time</th>
              </tr>
            </thead>
            <tbody>
              {recent_logs.length === 0 ? (
                <tr><td colSpan="6" className="table-row px-6 py-10 text-center text-slate-500">No gateway calls recorded yet.</td></tr>
              ) : recent_logs.map((log) => (
                <tr key={log.id} className="table-row">
                  <td className="px-5 py-3.5 sm:px-6">
                    <span className={`rounded-md border px-2 py-1 font-mono text-[10px] ${log.status_code === 200 ? 'border-emerald-400/15 bg-emerald-400/[0.07] text-emerald-300' : 'border-rose-400/15 bg-rose-400/[0.07] text-rose-300'}`}>
                      {log.status_code} {log.status_code === 200 ? 'OK' : 'LIMIT'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-medium text-slate-300">{log.key_name}</td>
                  <td className="px-5 py-3.5 font-mono text-slate-400">{log.model}</td>
                  <td className="px-5 py-3.5 text-slate-300">{log.tokens}</td>
                  <td className="px-5 py-3.5 text-slate-400">{log.latency_ms} ms</td>
                  <td className="px-5 py-3.5 text-slate-500">{new Date(log.created_at).toLocaleTimeString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
