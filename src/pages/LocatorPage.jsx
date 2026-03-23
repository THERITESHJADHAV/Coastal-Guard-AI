import { useState, useEffect } from 'react';
import { getRecyclingCenters } from '../services/api';

export default function LocatorPage({ addToast }) {
  const [centers, setCenters] = useState([]);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const filters = ['All', 'Plastic', 'Glass', 'E-Waste', 'Metal', 'Paper'];

  useEffect(() => {
    setLoading(true);
    getRecyclingCenters(filter)
      .then(data => { setCenters(data); setSelected(null); })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [filter]);

  const PIN_MAP = {
    'Worli Eco Station': { x: 85, y: 140 },
    'Dharavi Recycling Hub': { x: 180, y: 110 },
    'BKC Green Point': { x: 260, y: 95 },
    'Chembur Waste Exchange': { x: 320, y: 130 },
    'Lower Parel Eco Kiosk': { x: 55, y: 160 },
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Recycling Locator 📍</div>
          <div className="page-subtitle">Find nearest recycling facilities — Mumbai Coastal Area</div>
        </div>
        <button className="btn btn-outline btn-sm" onClick={() => addToast('success', 'Location detected: Worli, Mumbai')}>📡 Detect My Location</button>
      </div>

      <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
        {filters.map(f => (
          <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>

      {loading ? (
        <div className="grid-2">{[1,2,3,4].map(i => <div key={i} className="skeleton" style={{height:100}} />)}</div>
      ) : (
        <div className="grid-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {centers.map(c => (
              <div key={c.id} className={`center-card ${selected?.id === c.id ? 'selected' : ''}`} onClick={() => setSelected(c)}>
                <div className="center-pin">♻️</div>
                <div style={{ flex: 1 }}>
                  <div className="center-name">{c.name}</div>
                  <div className="center-addr">📌 {c.address}</div>
                  <div className="center-chips">
                    {c.types?.map(t => <span key={t} className="chip">{t}</span>)}
                  </div>
                  <div style={{ display: 'flex', gap: 12, fontSize: 11, color: 'var(--text-muted)' }}>
                    <span>⭐ {c.rating}</span>
                    <span>🕐 {c.hours}</span>
                  </div>
                </div>
                <div className="center-dist">{c.distance}</div>
              </div>
            ))}
          </div>

          <div>
            <div className="map-box" style={{ height: 360, marginBottom: 16, position: 'relative' }}>
              <div className="map-grid" />
              <svg width="100%" height="100%" viewBox="0 0 400 300" style={{ position: 'absolute', inset: 0 }}>
                {[50,100,150,200,250].map(y => <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="rgba(0,212,255,0.08)" strokeWidth="1" />)}
                {[80,160,240,320].map(x => <line key={x} x1={x} y1="0" x2={x} y2="300" stroke="rgba(0,212,255,0.08)" strokeWidth="1" />)}
                <path d="M0,220 C80,200 150,230 200,210 C250,190 300,220 400,200" stroke="rgba(0,212,255,0.3)" strokeWidth="2" fill="none" strokeDasharray="6,4" />
                <path d="M0,220 C80,200 150,230 200,210 C250,190 300,220 400,200 L400,300 L0,300 Z" fill="rgba(0,100,180,0.08)" />
                <path d="M20,180 C100,160 200,180 380,160" stroke="rgba(245,166,35,0.3)" strokeWidth="3" fill="none" />
                <text x="200" y="145" fill="rgba(245,166,35,0.5)" fontSize="9" textAnchor="middle" fontFamily="DM Sans">Mumbai Coastal Road</text>
                {centers.map(c => {
                  const pin = PIN_MAP[c.name];
                  if (!pin) return null;
                  const isActive = selected?.id === c.id;
                  return (
                    <g key={c.id} style={{ cursor: 'pointer' }} onClick={() => setSelected(c)}>
                      <circle cx={pin.x} cy={pin.y} r={isActive ? 10 : 7} fill={isActive ? '#00d4ff' : 'rgba(0,212,255,0.4)'} stroke={isActive ? '#00d4ff' : 'rgba(0,212,255,0.6)'} strokeWidth="2" />
                      {isActive && <circle cx={pin.x} cy={pin.y} r={16} fill="none" stroke="rgba(0,212,255,0.3)" strokeWidth="2" />}
                      <text x={pin.x} y={pin.y + 22} fill="rgba(232,244,253,0.7)" fontSize="9" textAnchor="middle" fontFamily="DM Sans">{c.name.split(' ')[0]}</text>
                    </g>
                  );
                })}
                <circle cx={100} cy={170} r={6} fill="#39d353" stroke="#39d353" strokeWidth="2" opacity="0.9" />
                <circle cx={100} cy={170} r={12} fill="none" stroke="rgba(57,211,83,0.4)" strokeWidth="2" />
                <text x={100} y={192} fill="rgba(57,211,83,0.8)" fontSize="9" textAnchor="middle" fontFamily="DM Sans">You</text>
              </svg>
              <div style={{ position: 'absolute', bottom: 10, right: 10, display: 'flex', gap: 8, fontSize: 11 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: '#00d4ff', display: 'inline-block' }} /> Facility</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: '#39d353', display: 'inline-block' }} /> You</span>
              </div>
            </div>

            {selected ? (
              <div className="card card-glow">
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 4 }}>{selected.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{selected.address}</div>
                  </div>
                  <span className="badge badge-cyan">{selected.distance}</span>
                </div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                  {selected.types?.map(t => <span key={t} className="badge badge-green">{t}</span>)}
                </div>
                <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-secondary)', marginBottom: 16 }}>
                  <span>⭐ {selected.rating} rating</span>
                  <span>🕐 {selected.hours}</span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => addToast('success', `Opening directions to ${selected.name}`)}>🧭 Get Directions</button>
                  <button className="btn btn-outline btn-sm" onClick={() => addToast('success', 'Details saved to your profile')}>🔖 Save</button>
                </div>
              </div>
            ) : (
              <div className="card" style={{ textAlign: 'center', padding: '24px' }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>👆</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Click a facility or map pin to see details</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
