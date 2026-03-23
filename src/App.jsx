import { useState, useCallback } from 'react';
import { useAuth, AuthProvider } from './context/AuthContext';
import Sidebar from './components/layout/Sidebar';
import ToastContainer from './components/ui/Toast';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import ScannerPage from './pages/ScannerPage';
import LocatorPage from './pages/LocatorPage';
import EventsPage from './pages/EventsPage';
import ImpactPage from './pages/ImpactPage';
import LeaderboardPage from './pages/LeaderboardPage';
import './styles/index.css';

function AppContent() {
  const { user, loading, logout, refreshUser } = useAuth();
  const [active, setActive] = useState('dashboard');
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((type, msg) => {
    const id = Date.now();
    setToasts(t => [...t, { id, type, msg }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  }, []);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-deep)' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🌊</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>Loading CoastalGuard AI...</div>
        </div>
      </div>
    );
  }

  if (!user) return <AuthPage />;

  const PAGE_MAP = {
    dashboard: <DashboardPage user={user} setActive={setActive} />,
    scanner: <ScannerPage user={user} addToast={addToast} refreshUser={refreshUser} />,
    locator: <LocatorPage addToast={addToast} />,
    events: <EventsPage addToast={addToast} refreshUser={refreshUser} />,
    impact: <ImpactPage user={user} />,
    leaderboard: <LeaderboardPage user={user} />,
  };

  return (
    <>
      <ToastContainer toasts={toasts} />
      <div className="app-shell">
        <Sidebar user={user} active={active} setActive={setActive} onLogout={logout} />
        <main className="main-content">{PAGE_MAP[active]}</main>
      </div>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
