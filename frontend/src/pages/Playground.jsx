import { useState } from 'react';
import { Send, Flame } from 'lucide-react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export default function Playground() {
  const [apiKey, setApiKey] = useState('');
  const [prompt, setPrompt] = useState('Explain sliding-window rate limiting in one sentence.');
  const [logs, setLogs] = useState([]);
  const [sending, setSending] = useState(false);

  const sendSingleRequest = async () => {
    if (!apiKey.startsWith('nx_live_')) {
      alert('Paste a valid nx_live_... API key first!');
      return;
    }
    setSending(true);
    try {
      const res = await axios.post(
        `${API_URL}/v1/chat/completions`,
        { model: 'nexus-gpt-4o-mini', messages: [{ role: 'user', content: prompt }] },
        { headers: { Authorization: `Bearer ${apiKey}` } }
      );
      setLogs((prev) => [
        {
          status: 200,
          latency: res.data.nexus_telemetry.latency_ms,
          remaining: res.data.nexus_telemetry.rate_limit_remaining,
          message: res.data.choices[0].message.content,
        },
        ...prev,
      ]);
    } catch (err) {
      setLogs((prev) => [
        {
          status: err.response?.status || 500,
          latency: '-',
          remaining: 0,
          message: err.response?.data?.detail || 'Request failed',
        },
        ...prev,
      ]);
    } finally {
      setSending(false);
    }
  };

  const simulateBurstTraffic = async () => {
    if (!apiKey.startsWith('nx_live_')) {
      alert('Paste a valid nx_live_... API key first!');
      return;
    }
    setSending(true);
    const batch = Array.from({ length: 8 }, () => sendSingleRequest());
    await Promise.all(batch);
    setSending(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Gateway Playground & Stress Tester</h2>
        <p className="text-sm text-slate-400">Test `/v1/chat/completions` or trigger a burst attack to verify 429 rate limiting.</p>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 space-y-4">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Bearer API Key (`nx_live_...`)</label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="nx_live_..."
            className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm font-mono text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Prompt Payload</label>
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={sendSingleRequest}
            disabled={sending}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg flex items-center gap-2 transition"
          >
            <Send className="w-4 h-4" /> Send Single Request
          </button>
          <button
            onClick={simulateBurstTraffic}
            disabled={sending}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white text-sm font-medium rounded-lg flex items-center gap-2 transition"
          >
            <Flame className="w-4 h-4" /> Simulate 8x Burst (Test Rate Limiter)
          </button>
        </div>
      </div>

      {/* Live Response Console */}
      <div className="space-y-2">
        {logs.map((item, idx) => (
          <div
            key={idx}
            className={`p-3.5 rounded-lg border font-mono text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
              item.status === 200
                ? 'bg-slate-900/90 border-slate-800 text-slate-200'
                : 'bg-rose-950/30 border-rose-500/40 text-rose-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className={`px-2 py-0.5 rounded font-bold ${item.status === 200 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                HTTP {item.status}
              </span>
              <span>{item.message}</span>
            </div>
            <div className="text-slate-400 shrink-0">
              Latency: {item.latency}ms | Remaining: {item.remaining}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}