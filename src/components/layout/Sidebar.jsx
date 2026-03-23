const NAV_ITEMS = [
  { id: 'dashboard', icon: '🏠', label: 'Dashboard' },
  { id: 'scanner', icon: '♻️', label: 'Waste Scanner' },
  { id: 'locator', icon: '📍', label: 'Recycling Locator' },
  { id: 'events', icon: '📅', label: 'Community Events' },
  { id: 'impact', icon: '📊', label: 'My Impact' },
  { id: 'leaderboard', icon: '🏆', label: 'Leaderboard' },
];

export default function Sidebar({ user, active, setActive, onLogout }) {
  return (
    <nav className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-badge">
          <div className="logo-icon">🌊</div>
          <div>
            <div className="logo-text">CoastalGuard AI</div>
            <div className="logo-sub">Mumbai Coastal Road</div>
          </div>
        </div>
      </div>
      <div className="nav-section">
        <div className="nav-label">Navigation</div>
        {NAV_ITEMS.map(item => (
          <div key={item.id} className={`nav-item ${active === item.id ? 'active' : ''}`} onClick={() => setActive(item.id)}>
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </div>
        ))}
      </div>
      <div style={{ padding: '12px 12px 0' }}>
        <div className="nav-label">System</div>
        <div className="nav-item" onClick={onLogout}>
          <span className="nav-icon">🚪</span>Sign Out
        </div>
      </div>
      <div className="sidebar-footer">
        <div className="user-chip">
          <div className="avatar">{user?.avatar}</div>
          <div className="user-info">
            <div className="user-name">{user?.name}</div>
            <div className="user-pts">⭐ {user?.points} pts</div>
          </div>
        </div>
      </div>
    </nav>
  );
}
