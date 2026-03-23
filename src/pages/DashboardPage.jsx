import { useState, useEffect } from 'react';
import { getEnvironmentData, getEvents } from '../services/api';

export default function DashboardPage({ user, setActive }) {
  const [envData, setEnvData] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [env, evts] = await Promise.all([getEnvironmentData(), getEvents()]);
      setEnvData(env);
      setEvents(evts);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    // Poll environmental data every 30 seconds for live feel
    const interval = setInterval(async () => {
      try {
        const env = await getEnvironmentData();
        setEnvData(env);
      } catch {}
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const barData = [
    { lbl: 'Mon', v: 60 }, { lbl: 'Tue', v: 85 }, { lbl: 'Wed', v: 40 },
    { lbl: 'Thu', v: 90 }, { lbl: 'Fri', v: 70 }, { lbl: 'Sat', v: 55 }, { lbl: 'Sun', v: 45 },
  ];
  const maxV = Math.max(...barData.map(d => d.v));

  if (loading) {
    return (
      <div>
        <div className="page-header">
          <div>
            <div className="page-title">Loading Dashboard...</div>
          </div>
        </div>
        <div className="env-grid">
          {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{height:80}} />)}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Good Morning, {user?.name?.split(' ')[0]} 👋</div>
          <div className="page-subtitle" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="live-dot" /> Live environmental data — Mumbai Coastal Zone
          </div>
        </div>
        <button className="btn btn-outline btn-sm" onClick={() => setActive('scanner')}>♻️ Scan Waste</button>
      </div>

      {/* ENV GRID */}
      {envData && (
        <div className="env-grid">
          <div className="env-tile">
            <div className="env-val" style={{ color: envData.airQuality.color }}>{envData.airQuality.aqi}</div>
            <div className="env-key">AQI — Air Quality</div>
            <div style={{ marginTop: 6 }}><span className={`badge ${envData.airQuality.aqi <= 50 ? 'badge-green' : envData.airQuality.aqi <= 100 ? 'badge-amber' : 'badge-red'}`}>{envData.airQuality.label}</span></div>
          </div>
          <div className="env-tile">
            <div className="env-val" style={{ color: envData.waterQuality.color }}>{envData.waterQuality.score}</div>
            <div className="env-key">Water Quality Index</div>
            <div style={{ marginTop: 6 }}><span className="badge badge-cyan">{envData.waterQuality.label}</span></div>
          </div>
          <div className="env-tile">
            <div className="env-val" style={{ color: '#00d4ff' }}>{envData.temperature}</div>
            <div className="env-key">Temperature</div>
            <div style={{ marginTop: 6, fontSize: 11, color: 'var(--text-muted)' }}>Humidity {envData.humidity}</div>
          </div>
          <div className="env-tile">
            <div className="env-val" style={{ color: '#00b89c' }}>{envData.waveHeight}</div>
            <div className="env-key">Wave Height</div>
            <div style={{ marginTop: 6 }}><span className="badge badge-cyan">{envData.tideStatus}</span></div>
          </div>
        </div>
      )}

      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="card card-glow">
          <div className="card-title">Coastal Conditions</div>
          {envData && [
            { label: 'Wind Speed', val: envData.windSpeed, pct: 42, color: '#00d4ff' },
            { label: 'UV Index', val: envData.uvIndex, pct: (envData.uvIndex / 11) * 100, color: '#f59e0b' },
            { label: 'Visibility', val: envData.visibility, pct: 62, color: '#00b89c' },
            { label: 'Plastic Alert', val: envData.plasticAlert, pct: envData.plasticPct || 50, color: '#f59e0b' },
          ].map(item => (
            <div className="gauge-row" key={item.label}>
              <div className="gauge-label">{item.label}</div>
              <div className="gauge-bar"><div className="gauge-fill" style={{ width: `${item.pct}%`, background: item.color }} /></div>
              <div className="gauge-val" style={{ color: item.color }}>{item.val}</div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-title">Weekly Community Activity</div>
          <div className="bar-chart">
            {barData.map(d => (
              <div className="bar-col" key={d.lbl}>
                <div className="bar" style={{ height: `${(d.v / maxV) * 84}px`, background: 'linear-gradient(to top, #00d4ff, #00b89c)' }} />
                <div className="bar-lbl">{d.lbl}</div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>Scans + event participation across Mumbai</div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid-4" style={{ marginBottom: 16 }}>
        <div className="stat-card">
          <div className="stat-icon">♻️</div>
          <div className="stat-value">{user?.scans || 0}</div>
          <div className="stat-label">Waste Scans</div>
          <div className="stat-change change-up">↑ 12% this week</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-value">{user?.events || 0}</div>
          <div className="stat-label">Events Joined</div>
          <div className="stat-change change-up">↑ 2 this month</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⭐</div>
          <div className="stat-value">{user?.points || 0}</div>
          <div className="stat-label">Impact Points</div>
          <div className="stat-change change-up">Top 15%</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏅</div>
          <div className="stat-value">{user?.badges?.length || 0}</div>
          <div className="stat-label">Badges Earned</div>
          <div style={{ marginTop: 6 }}>{user?.badges?.map((b, i) => <span key={i} style={{ fontSize: 16 }}>{b}</span>)}</div>
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div className="card-title" style={{ marginBottom: 0 }}>Upcoming Events Near You</div>
          <button className="btn btn-outline btn-sm" onClick={() => setActive('events')}>View All</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {events.slice(0, 3).map(ev => {
            const d = new Date(ev.date);
            const mon = d.toLocaleString('default', { month: 'short' }).toUpperCase();
            const day = d.getDate();
            return (
              <div key={ev.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div className="event-date-box">
                  <div className="event-month">{mon}</div>
                  <div className="event-day">{day}</div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text-primary)' }}>{ev.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{ev.location}</div>
                </div>
                <span className="badge badge-cyan">{ev.joined} joined</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
