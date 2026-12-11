import { useState } from 'react';
import './App.css';
import AuthPage from './pages/AuthPage';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import ApiKeys from './pages/ApiKeys';
import Playground from './pages/Playground';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('nexus_token'));
  const [activeTab, setActiveTab] = useState('overview');

  const handleLogout = () => {
    localStorage.removeItem('nexus_token');
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <AuthPage onAuthSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="app-shell">
      <div className="app-layout">
        <Navbar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />
        <div className="app-main">
          <header className="topbar">
            <div>
              <p className="eyebrow">Workspace / {activeTab === 'overview' ? 'Overview' : activeTab === 'keys' ? 'API keys' : 'Playground'}</p>
              <h1 className="mt-1 text-lg font-semibold tracking-tight text-white">
                {activeTab === 'overview' ? 'Gateway overview' : activeTab === 'keys' ? 'API key management' : 'Gateway playground'}
              </h1>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-emerald-500/15 bg-emerald-500/[0.07] px-3 py-1.5 text-xs font-medium text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
              Gateway online
            </div>
          </header>
          <main className="page-content">
            {activeTab === 'overview' && <Dashboard />}
            {activeTab === 'keys' && <ApiKeys />}
            {activeTab === 'playground' && <Playground />}
          </main>
        </div>
      </div>
    </div>
  );
}