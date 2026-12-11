import { useState } from 'react';
import { Shield, ArrowRight, Activity, LockKeyhole, KeyRound, Sparkles } from 'lucide-react';
import api from '../services/api';

export default function AuthPage({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const payload = isLogin ? { email, password } : { email, password, full_name: fullName };
      const res = await api.post(endpoint, payload);
      localStorage.setItem('nexus_token', res.data.access_token);
      onAuthSuccess();
    } catch (err) {
      setError(err.response?.data?.detail || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <section className="auth-showcase">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl border border-indigo-300/15 bg-indigo-400/10 text-indigo-200"><Shield className="h-5 w-5" /></div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-white">Nexus<span className="text-indigo-300">AI</span></p>
            <p className="text-[10px] font-medium tracking-[0.16em] text-slate-500">GATEWAY CONSOLE</p>
          </div>
        </div>

        <div className="max-w-xl py-14">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-300/15 bg-indigo-300/[0.06] px-3 py-1.5 text-[11px] font-medium text-indigo-200">
            <Sparkles className="h-3.5 w-3.5" /> One secure layer for every model
          </div>
          <h1 className="text-4xl font-semibold leading-[1.13] tracking-tight text-white lg:text-5xl">
            Your AI gateway,<br /><span className="bg-gradient-to-r from-indigo-300 to-violet-300 bg-clip-text text-transparent">under control.</span>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-7 text-slate-400">
            Secure API access, enforce rate limits, and understand every request from one focused workspace.
          </p>

          <div className="mt-10 max-w-md rounded-2xl border border-slate-700/50 bg-slate-900/55 p-5 backdrop-blur">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-300">Gateway status</p>
                <p className="mt-1 text-[11px] text-slate-500">Protection is active</p>
              </div>
              <span className="flex items-center gap-1.5 rounded-full border border-emerald-400/15 bg-emerald-400/[0.07] px-2.5 py-1 text-[10px] text-emerald-300">
                <i className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Operational
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-700/40 bg-black/10 p-3.5">
                <Activity className="mb-3 h-4 w-4 text-indigo-300" />
                <p className="text-xs font-medium text-slate-200">Live telemetry</p>
                <p className="mt-1 text-[10px] text-slate-500">Traffic at a glance</p>
              </div>
              <div className="rounded-xl border border-slate-700/40 bg-black/10 p-3.5">
                <KeyRound className="mb-3 h-4 w-4 text-cyan-300" />
                <p className="text-xs font-medium text-slate-200">Secure keys</p>
                <p className="mt-1 text-[10px] text-slate-500">Per-key access control</p>
              </div>
            </div>
          </div>
        </div>
        <p className="text-[11px] text-slate-600">Built for teams shipping reliable AI products.</p>
      </section>

      <section className="auth-panel">
        <div className="w-full max-w-[410px]">
          <div className="mb-8 flex items-center gap-3 md:hidden">
            <div className="grid h-10 w-10 place-items-center rounded-xl border border-indigo-300/15 bg-indigo-400/10 text-indigo-200"><Shield className="h-5 w-5" /></div>
            <div>
              <p className="text-sm font-semibold text-white">Nexus<span className="text-indigo-300">AI</span></p>
              <p className="text-[10px] tracking-[0.16em] text-slate-500">GATEWAY CONSOLE</p>
            </div>
          </div>

          <div className="mb-7">
            <p className="eyebrow mb-2">{isLogin ? 'Welcome back' : 'Get started'}</p>
            <h2 className="text-2xl font-semibold tracking-tight text-white">{isLogin ? 'Sign in to your account' : 'Create your account'}</h2>
            <p className="mt-2 text-sm text-slate-400">{isLogin ? 'Access your gateway workspace and telemetry.' : 'Set up your secure AI gateway workspace.'}</p>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-xl border border-slate-700/50 bg-slate-900/70 p-1">
            <button type="button" onClick={() => { setIsLogin(true); setError(''); }} className={`rounded-lg py-2.5 text-xs font-medium transition ${isLogin ? 'border border-slate-700/50 bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}>
              Sign in
            </button>
            <button type="button" onClick={() => { setIsLogin(false); setError(''); }} className={`rounded-lg py-2.5 text-xs font-medium transition ${!isLogin ? 'border border-slate-700/50 bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}>
              Create account
            </button>
          </div>

          {error && <div role="alert" className="mb-4 rounded-lg border border-rose-400/20 bg-rose-400/[0.06] px-3.5 py-3 text-xs text-rose-300">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label htmlFor="full-name" className="mb-2 block text-xs font-medium text-slate-400">Full name</label>
                <input id="full-name" type="text" required autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Alex Rivera" className="field text-sm" />
              </div>
            )}
            <div>
              <label htmlFor="email" className="mb-2 block text-xs font-medium text-slate-400">Email address</label>
              <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className="field text-sm" />
            </div>
            <div>
              <label htmlFor="password" className="mb-2 flex items-center justify-between text-xs font-medium text-slate-400">
                Password <LockKeyhole className="h-3.5 w-3.5 text-slate-600" />
              </label>
              <input id="password" type="password" required minLength={6} autoComplete={isLogin ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" className="field text-sm" />
            </div>
            <button type="submit" disabled={loading} className="primary-button mt-2 min-h-[44px] w-full">
              {loading ? 'Please wait…' : isLogin ? 'Sign in' : 'Create account'}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-600">
            <LockKeyhole className="h-3 w-3" /> Your workspace is protected with secure authentication.
          </p>
        </div>
      </section>
    </div>
  );
}
