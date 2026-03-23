import { useState, useEffect } from 'react';
import { getScanHistory } from '../services/api';

export default function ImpactPage({ user }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getScanHistory()
      .then(data => {
        setActivities(data.map(s => ({
          icon: '♻️',
          bg: 'rgba(0,212,255,0.1)',
          title: `Classified: ${s.category}`,
          time: new Date(s.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
          pts: s.points_earned,
        })));
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const scans = user?.scans || 0;
  const events = user?.events || 0;
  const points = user?.points || 0;
  const scanPts = scans * 20;
  const eventPts = events * 50;
  const bonusPts = points - scanPts - eventPts;

  const BADGES = [
    { badge: '🌊', name: 'Wave Watcher', desc: 'First 5 scans', earned: scans >= 5 },
    { badge: '♻️', name: 'Recycler Pro', desc: '20+ scans', earned: scans >= 20 },
    { badge: '🌱', name: 'Green Guardian', desc: '5 events', earned: events >= 5 },
    { badge: '🏆', name: 'Champion', desc: '1000+ pts', earned: points >= 1000 },
    { badge: '🤝', name: 'Community Hero', desc: '10 events', earned: events >= 10 },
    { badge: '⭐', name: 'Eco Legend', desc: '2000+ pts', earned: points >= 2000 },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">My Impact 📊</div>
          <div className="page-subtitle">Track your environmental contributions and sustainability journey</div>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-icon">⭐</div>
          <div className="stat-value" style={{ color: 'var(--accent-cyan)' }}>{points}</div>
          <div className="stat-label">Total Points</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">♻️</div>
          <div className="stat-value">{scans}</div>
          <div className="stat-label">Waste Scanned</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-value">{events}</div>
          <div className="stat-label">Events Joined</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏅</div>
          <div className="stat-value">{user?.badges?.length || 0}</div>
          <div className="stat-label">Badges Earned</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-title">Points Breakdown</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { label: 'Waste Scans', pts: scanPts, pct: points > 0 ? Math.min(100, (scanPts / points) * 100) : 0, color: 'var(--accent-cyan)' },
              { label: 'Events Attended', pts: eventPts, pct: points > 0 ? Math.min(100, (eventPts / points) * 100) : 0, color: 'var(--accent-green)' },
              { label: 'Bonus & Others', pts: Math.max(0, bonusPts), pct: points > 0 ? Math.min(100, (Math.max(0, bonusPts) / points) * 100) : 0, color: 'var(--accent-purple)' },
            ].map(item => (
              <div key={item.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                  <span style={{ color: item.color, fontWeight: 700 }}>{item.pts} pts</span>
                </div>
                <div className="gauge-bar" style={{ height: 8 }}><div className="gauge-fill" style={{ width: `${item.pct}%`, background: item.color }} /></div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-title">Badges & Achievements</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
            {BADGES.map(b => (
              <div key={b.name} style={{ textAlign: 'center', padding: '14px 8px', background: b.earned ? 'rgba(0,212,255,0.06)' : 'var(--bg-panel)', border: `1px solid ${b.earned ? 'rgba(0,212,255,0.2)' : 'var(--border)'}`, borderRadius: 10, opacity: b.earned ? 1 : 0.45 }}>
                <div style={{ fontSize: 28, marginBottom: 6 }}>{b.badge}</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-primary)' }}>{b.name}</div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{b.desc}</div>
                {b.earned && <div style={{ fontSize: 10, color: 'var(--accent-green)', marginTop: 4 }}>✓ Earned</div>}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Recent Scan Activity</div>
        {loading ? (
          <div>{[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 50, marginBottom: 8 }} />)}</div>
        ) : activities.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)' }}>No scans yet. Start scanning waste to see your activity here!</div>
        ) : (
          activities.map((a, i) => (
            <div key={i} className="activity-item">
              <div className="activity-icon" style={{ background: a.bg }}>{a.icon}</div>
              <div>
                <div className="activity-title">{a.title}</div>
                <div className="activity-time">{a.time}</div>
              </div>
              <div className="activity-pts">+{a.pts} pts</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
