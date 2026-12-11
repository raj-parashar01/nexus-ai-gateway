import { useState } from 'react';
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
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && <Dashboard />}
        {activeTab === 'keys' && <ApiKeys />}
        {activeTab === 'playground' && <Playground />}
      </main>
    </div>
  );
}