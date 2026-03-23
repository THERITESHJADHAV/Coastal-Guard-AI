import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        if (!form.name || !form.email || !form.password) {
          setError('All fields are required.');
          setLoading(false);
          return;
        }
        await register(form.name, form.email, form.password);
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="auth-screen">
      <div className="auth-bg" />
      <svg className="auth-waves" viewBox="0 0 1440 200" preserveAspectRatio="none" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 200, opacity: 0.15 }}>
        <path d="M0,100 C360,160 720,40 1080,100 C1260,130 1380,80 1440,100 L1440,200 L0,200 Z" fill="url(#wg)" />
        <defs><linearGradient id="wg" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#00d4ff" /><stop offset="100%" stopColor="#00b89c" /></linearGradient></defs>
      </svg>
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-icon">🌊</div>
          <div className="auth-title">CoastalGuard AI</div>
          <div className="auth-sub">Mumbai Coastal Road — Environmental Platform</div>
        </div>
        <div className="tabs">
          <div className={`tab ${mode === 'login' ? 'active' : ''}`} onClick={() => { setMode('login'); setError(''); }}>Sign In</div>
          <div className={`tab ${mode === 'signup' ? 'active' : ''}`} onClick={() => { setMode('signup'); setError(''); }}>Create Account</div>
        </div>
        {error && <div className="error-msg">{error}</div>}
        {mode === 'signup' && (
          <div className="form-group">
            <label className="label">Full Name</label>
            <input className="input" placeholder="Your full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
        )}
        <div className="form-group">
          <label className="label">Email Address</label>
          <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} onKeyDown={e => e.key === 'Enter' && handle()} />
        </div>
        <div className="form-group">
          <label className="label">Password</label>
          <input className="input" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} onKeyDown={e => e.key === 'Enter' && handle()} />
        </div>
        <button className="btn btn-primary btn-full" onClick={handle} disabled={loading}>
          {loading ? <span>⏳ Please wait…</span> : mode === 'login' ? '🔐 Sign In' : '🌱 Create Account'}
        </button>
        <div className="auth-switch">
          {mode === 'login' ? <>No account? <a onClick={() => setMode('signup')}>Sign up free</a></> : <>Already a member? <a onClick={() => setMode('login')}>Sign in</a></>}
        </div>
        <div className="auth-divider"><span>Demo credentials</span></div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>priya@example.com / pass123</div>
      </div>
    </div>
  );
}
