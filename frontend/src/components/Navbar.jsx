import { Shield, Key, Activity, Terminal, LogOut, Boxes } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, onLogout }) {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'keys', label: 'API keys', icon: Key },
    { id: 'playground', label: 'Playground', icon: Terminal },
  ];

  return (
    <aside className="sidebar">
      <div className="flex items-center gap-3 px-1">
        <div className="grid h-10 w-10 place-items-center rounded-xl border border-indigo-300/15 bg-gradient-to-br from-indigo-400/20 to-violet-500/10 text-indigo-200">
          <Boxes className="h-5 w-5" />
        </div>
        <div>
          <span className="block text-[15px] font-semibold tracking-tight text-white">Nexus<span className="text-indigo-300">AI</span></span>
          <span className="block text-[10px] font-medium tracking-[0.16em] text-slate-500">GATEWAY CONSOLE</span>
        </div>
      </div>

      <p className="eyebrow mt-10 px-3">Platform</p>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`sidebar-link${active ? ' active' : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon className="h-[17px] w-[17px]" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="mb-4 rounded-xl border border-indigo-300/10 bg-indigo-400/[0.06] p-3.5">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Shield className="h-4 w-4 text-indigo-300" /> Protected gateway
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500">Your API traffic is authenticated and rate limited.</p>
        </div>
        <button
          onClick={onLogout}
          className="sidebar-link w-full text-rose-300/80 hover:border-rose-400/10 hover:bg-rose-400/[0.06] hover:text-rose-200"
          title="Sign out"
        >
          <LogOut className="h-[17px] w-[17px]" />
          <span>Sign out</span>
        </button>
        <p className="mt-4 px-3 text-[10px] text-slate-600">NexusAI Gateway · v1.0</p>
      </div>
    </aside>
  );
}