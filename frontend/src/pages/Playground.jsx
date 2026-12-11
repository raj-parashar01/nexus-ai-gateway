import { useState } from 'react';
import { Send, Flame, Terminal, Activity, Clock3, Gauge, LockKeyhole } from 'lucide-react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export default function Playground() {
  const [apiKey, setApiKey] = useState('');
  const [prompt, setPrompt] = useState('Explain sliding-window rate limiting in one sentence.');
  const [logs, setLogs] = useState([]);
  const [sending, setSending] = useState(false);
  const [validationError, setValidationError] = useState('');

  const request = async () => {
    try {
      const res = await axios.post(
        `${API_URL}/v1/chat/completions`,
        { model: 'nexus-gpt-4o-mini', messages: [{ role: 'user', content: prompt }] },
        { headers: { Authorization: `Bearer ${apiKey}` } }
      );
      return {
        status: 200,
        latency: res.data.nexus_telemetry.latency_ms,
        remaining: res.data.nexus_telemetry.rate_limit_remaining,
        message: res.data.choices[0].message.content,
      };
    } catch (err) {
      return {
        status: err.response?.status || 500,
        latency: '-',
        remaining: 0,
        message: err.response?.data?.detail || 'Request failed',
      };
    }
  };

  const validateKey = () => {
    if (!apiKey.startsWith('nx_live_')) {
      setValidationError('Enter an API key beginning with nx_live_ to send a request.');
      return false;
    }
    setValidationError('');
    return true;
  };

  const sendSingleRequest = async () => {
    if (!validateKey()) return;
    setSending(true);
    const result = await request();
    setLogs((previous) => [result, ...previous]);
    setSending(false);
  };

  const simulateBurstTraffic = async () => {
    if (!validateKey()) return;
    setSending(true);
    const results = await Promise.all(Array.from({ length: 8 }, request));
    setLogs((previous) => [...results.reverse(), ...previous]);
    setSending(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-2">Developer tools</p>
        <h2 className="text-2xl font-semibold tracking-tight text-white">Test your gateway</h2>
        <p className="mt-2 text-sm text-slate-400">Send a chat completion and inspect the response and rate-limit telemetry.</p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(270px,0.65fr)]">
        <section className="surface p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-400/10 text-indigo-300"><Terminal className="h-4 w-4" /></span>
            <div>
              <h3 className="text-sm font-semibold text-slate-100">Request configuration</h3>
              <p className="mt-0.5 text-xs text-slate-500">Configure a request to the chat completions endpoint.</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="playground-key" className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-400">
                <LockKeyhole className="h-3.5 w-3.5" /> Bearer API key
              </label>
              <input id="playground-key" type="password" autoComplete="off" value={apiKey} onChange={(e) => { setApiKey(e.target.value); setValidationError(''); }} placeholder="nx_live_..." className="field font-mono text-sm" />
              {validationError && <p className="mt-2 text-xs text-rose-300">{validationError}</p>}
            </div>

            <div>
              <label htmlFor="playground-prompt" className="mb-2 block text-xs font-medium text-slate-400">Prompt</label>
              <textarea id="playground-prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={5} className="field resize-y text-sm leading-relaxed" placeholder="Write a prompt to send to the model…" />
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-slate-700/40 pt-4">
              <button onClick={sendSingleRequest} disabled={sending || !prompt.trim()} className="primary-button min-h-[40px]">
                <Send className="h-3.5 w-3.5" /> {sending ? 'Sending…' : 'Send request'}
              </button>
              <button onClick={simulateBurstTraffic} disabled={sending || !prompt.trim()} className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-amber-400/20 bg-amber-400/[0.07] px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/[0.12] disabled:cursor-not-allowed disabled:opacity-50">
                <Flame className="h-3.5 w-3.5" /> Run 8-request burst
              </button>
            </div>
          </div>
        </section>

        <aside className="space-y-4">
          <div className="surface p-5">
            <p className="eyebrow">Endpoint</p>
            <code className="mt-3 block break-all rounded-lg border border-slate-700/50 bg-[#090d15] px-3 py-2.5 font-mono text-xs text-indigo-200">POST /v1/chat/completions</code>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">Requests use the <span className="font-mono text-slate-400">nexus-gpt-4o-mini</span> model and return gateway telemetry.</p>
          </div>
          <div className="surface p-5">
            <p className="eyebrow">What you can test</p>
            <div className="mt-4 space-y-3">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-cyan-400/10 text-cyan-300"><Activity className="h-3.5 w-3.5" /></span>
                <div><p className="text-xs font-medium text-slate-200">Response status</p><p className="mt-1 text-[11px] leading-relaxed text-slate-500">Verify authentication and request handling.</p></div>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-amber-400/10 text-amber-300"><Gauge className="h-3.5 w-3.5" /></span>
                <div><p className="text-xs font-medium text-slate-200">Rate-limit behavior</p><p className="mt-1 text-[11px] leading-relaxed text-slate-500">Burst requests to observe limits and remaining quota.</p></div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <section className="surface overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-700/40 px-5 py-4 sm:px-6">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">Response console</h3>
            <p className="mt-1 text-xs text-slate-500">{logs.length ? `${logs.length} response${logs.length === 1 ? '' : 's'} in this session` : 'Responses and telemetry will appear here.'}</p>
          </div>
          <Clock3 className="h-4 w-4 text-slate-500" />
        </div>
        {logs.length === 0 ? (
          <div className="grid min-h-40 place-items-center p-8 text-center">
            <div>
              <Terminal className="mx-auto mb-2 h-5 w-5 text-slate-600" />
              <p className="text-sm text-slate-400">Ready when you are</p>
              <p className="mt-1 text-xs text-slate-600">Send a request to see the response here.</p>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-700/40">
            {logs.map((item, index) => (
              <div key={`${index}-${item.status}`} className="flex flex-col gap-3 px-5 py-4 sm:px-6 md:flex-row md:items-start md:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <span className={`mt-0.5 shrink-0 rounded-md border px-2 py-1 font-mono text-[10px] font-semibold ${item.status === 200 ? 'border-emerald-400/15 bg-emerald-400/[0.07] text-emerald-300' : 'border-rose-400/15 bg-rose-400/[0.07] text-rose-300'}`}>
                    HTTP {item.status}
                  </span>
                  <p className="min-w-0 whitespace-pre-wrap break-words text-xs leading-relaxed text-slate-300">{item.message}</p>
                </div>
                <div className="flex shrink-0 items-center gap-4 pl-1 text-[11px] text-slate-500 md:pl-0">
                  <span>Latency: <b className="font-medium text-slate-300">{item.latency} ms</b></span>
                  <span>Remaining: <b className="font-medium text-slate-300">{item.remaining}</b></span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
