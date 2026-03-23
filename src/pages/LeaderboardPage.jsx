import { useState, useEffect } from 'react';
import { getLeaderboard } from '../services/api';

export default function LeaderboardPage({ user }) {
  const [board, setBoard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLeaderboard()
      .then(data => setBoard(data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const rankColor = (r) => r === 1 ? 'var(--accent-amber)' : r === 2 ? '#94a3b8' : r === 3 ? '#d97706' : 'var(--text-secondary)';
  const rankClass = (r) => r === 1 ? 'rank-gold' : r === 2 ? 'rank-silver' : r === 3 ? 'rank-bronze' : '';

  if (loading) {
    return (
      <div>
        <div className="page-header"><div><div className="page-title">Leaderboard 🏆</div></div></div>
        {[1,2,3,4,5].map(i => <div key={i} className="skeleton" style={{ height: 60, marginBottom: 8 }} />)}
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Leaderboard 🏆</div>
          <div className="page-subtitle">Top contributors to Mumbai's coastal sustainability</div>
        </div>
        <span className="badge badge-cyan">Season 1 · April 2026</span>
      </div>

      {/* Top 3 Podium */}
      {board.length >= 3 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginBottom: 24, alignItems: 'flex-end' }}>
          {[board[1], board[0], board[2]].map((u, idx) => {
            const heights = [120, 150, 100];
            const isMe = u.id === user?.id;
            return (
              <div key={u.name} style={{ textAlign: 'center', width: 120 }}>
                <div className="avatar avatar-lg" style={{ margin: '0 auto 8px', background: idx === 1 ? 'linear-gradient(135deg,#f59e0b,#d97706)' : idx === 0 ? 'linear-gradient(135deg,#94a3b8,#64748b)' : 'linear-gradient(135deg,#d97706,#92400e)', boxShadow: isMe ? '0 0 20px rgba(0,212,255,0.4)' : 'none' }}>
                  {u.avatar}
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, color: isMe ? 'var(--accent-cyan)' : 'var(--text-primary)', marginBottom: 4 }}>{u.name.split(' ')[0]}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 800, color: rankColor(u.rank), marginBottom: 4 }}>{u.points}</div>
                <div style={{ background: rankColor(u.rank), height: heights[idx], borderRadius: '6px 6px 0 0', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 8, fontSize: 20, opacity: 0.8 }}>
                  {u.rank === 1 ? '🥇' : u.rank === 2 ? '🥈' : '🥉'}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="card">
        <div className="card-title">Full Rankings</div>
        {board.map(u => {
          const isMe = u.id === user?.id;
          return (
            <div key={u.name} className="lb-row" style={isMe ? { background: 'rgba(0,212,255,0.04)', margin: '0 -20px', padding: '12px 20px', borderRadius: 8 } : {}}>
              <div className={`lb-rank ${rankClass(u.rank)}`}>{u.rank <= 3 ? ['🥇', '🥈', '🥉'][u.rank - 1] : u.rank}</div>
              <div className="avatar" style={isMe ? { background: 'linear-gradient(135deg,#00d4ff,#7c5af0)' } : {}}>{u.avatar}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: isMe ? 'var(--accent-cyan)' : 'var(--text-primary)' }}>{u.name}{isMe ? ' (You)' : ''}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{u.badges} badge{u.badges !== 1 ? 's' : ''}</div>
              </div>
              <div className="lb-points">{u.points}</div>
            </div>
          );
        })}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-title">How to Earn Points</div>
        <div className="grid-3" style={{ gap: 12 }}>
          {[
            { icon: '♻️', action: 'Waste Scan', pts: 20, color: 'var(--accent-cyan)' },
            { icon: '📅', action: 'Join Event', pts: 50, color: 'var(--accent-green)' },
            { icon: '📍', action: 'Visit Center', pts: 10, color: 'var(--accent-teal)' },
            { icon: '🔖', action: 'Save Location', pts: 5, color: 'var(--accent-purple)' },
            { icon: '✅', action: 'Complete Event', pts: 100, color: 'var(--accent-amber)' },
            { icon: '🎯', action: 'First Scan', pts: 50, color: 'var(--accent-red)' },
          ].map(item => (
            <div key={item.action} style={{ background: 'var(--bg-card2)', border: '1px solid var(--border)', borderRadius: 10, padding: 14, textAlign: 'center' }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{item.icon}</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{item.action}</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: item.color, fontFamily: 'var(--font-display)', marginTop: 4 }}>+{item.pts}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
