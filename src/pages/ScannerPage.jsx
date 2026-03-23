import { useState, useRef } from 'react';
import { classifyWaste } from '../services/api';

const DEMO_SCANS = [
  { label: 'Plastic Bottle', key: 'plastic', emoji: '🍶' },
  { label: 'Glass Jar', key: 'glass', emoji: '🫙' },
  { label: 'Aluminium Can', key: 'metal', emoji: '🥫' },
  { label: 'Paper / Cardboard', key: 'paper', emoji: '📦' },
  { label: 'Food Scraps', key: 'food', emoji: '🥦' },
  { label: 'Old Phone / Electronics', key: 'ewaste', emoji: '📱' },
];

export default function ScannerPage({ user, addToast, refreshUser }) {
  const [imgSrc, setImgSrc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [drag, setDrag] = useState(false);
  const fileRef = useRef();

  const handleFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => { setImgSrc(e.target.result); setResult(null); };
    reader.readAsDataURL(file);
  };

  const classifyWithAI = async () => {
    if (!imgSrc) return;
    setLoading(true);
    setResult(null);
    try {
      const data = await classifyWaste(imgSrc, null);
      setResult(data);
      addToast('success', '+20 points! Waste classified successfully.');
      refreshUser();
    } catch (err) {
      addToast('error', err.message || 'AI analysis failed. Try a demo scan.');
    }
    setLoading(false);
  };

  const demoScan = async (key) => {
    setLoading(true);
    try {
      const data = await classifyWaste(null, key);
      setResult(data);
      addToast('success', '+20 points! Waste classified successfully.');
      refreshUser();
    } catch (err) {
      addToast('error', err.message || 'Classification failed.');
    }
    setLoading(false);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">AI Waste Scanner ♻️</div>
          <div className="page-subtitle">Upload or capture waste images for instant AI classification</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span className="badge badge-green">+20 pts per scan</span>
        </div>
      </div>

      <div className="grid-2">
        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-title">Upload Waste Image</div>
            <div
              className={`upload-zone ${drag ? 'drag' : ''}`}
              onDragOver={e => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={e => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }}
            >
              {imgSrc
                ? <img src={imgSrc} alt="uploaded waste" className="preview-img" />
                : <>
                    <div className="upload-icon">📸</div>
                    <div className="upload-text">Drag & drop or click to upload</div>
                    <div className="upload-hint">JPG, PNG supported — max 10MB</div>
                  </>
              }
              <input className="upload-input" ref={fileRef} type="file" accept="image/*" onChange={e => handleFile(e.target.files[0])} />
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button className="btn btn-outline btn-sm" onClick={() => fileRef.current.click()}>📁 Browse File</button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={classifyWithAI} disabled={!imgSrc || loading}>
                {loading ? <>🔄 Analyzing<span className="loading-dots" /></> : '🤖 Classify with AI'}
              </button>
              {imgSrc && <button className="btn btn-outline btn-sm" onClick={() => { setImgSrc(null); setResult(null); }}>✕</button>}
            </div>
          </div>

          <div className="card">
            <div className="card-title">Quick Demo Scans</div>
            <div className="grid-2" style={{ gap: 8 }}>
              {DEMO_SCANS.map(s => (
                <button key={s.key} className="btn btn-outline btn-sm" style={{ justifyContent: 'flex-start', gap: 8 }} onClick={() => demoScan(s.key)} disabled={loading}>
                  <span>{s.emoji}</span>{s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          {result ? (
            <div className="card">
              <div className="card-title">Classification Result</div>
              <div className="result-card">
                <div className="result-category" style={{ color: result.color }}>{result.category}</div>
                <div className="result-recyclable">
                  {result.recyclable
                    ? <><span style={{ fontSize: 20 }}>✅</span><span style={{ color: 'var(--accent-green)' }}>RECYCLABLE</span></>
                    : <><span style={{ fontSize: 20 }}>🚫</span><span style={{ color: 'var(--accent-red)' }}>NON-RECYCLABLE</span></>
                  }
                  <span className="badge badge-cyan" style={{ marginLeft: 'auto' }}>Confidence: {result.confidence || 'High'}</span>
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 10 }}>Disposal Instructions:</div>
                <ul className="disposal-list">
                  {result.dispTips?.map((t, i) => <li key={i} className="disposal-item">{t}</li>)}
                </ul>
                <div className="tip-box">💡 {result.tip}</div>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                <button className="btn btn-outline btn-sm" onClick={() => setResult(null)}>🔄 Scan Another</button>
                <div style={{ flex: 1 }} />
                <span className="badge badge-green">+20 pts earned!</span>
              </div>
            </div>
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: '60px 20px' }}>
              <div style={{ fontSize: 56, marginBottom: 16 }}>🔍</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>No Scan Yet</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Upload an image or use a demo scan to see AI-powered waste classification and disposal recommendations.</div>
            </div>
          )}

          <div className="card" style={{ marginTop: 16 }}>
            <div className="card-title">Your Scan Stats</div>
            <div style={{ display: 'flex', justifyContent: 'space-around', textAlign: 'center', padding: '8px 0' }}>
              <div><div className="stat-value">{user?.scans || 0}</div><div className="stat-label">Total Scans</div></div>
              <div style={{ width: 1, background: 'var(--border)' }} />
              <div><div className="stat-value" style={{ color: 'var(--accent-green)' }}>{(user?.scans || 0) * 20}</div><div className="stat-label">Points Earned</div></div>
              <div style={{ width: 1, background: 'var(--border)' }} />
              <div><div className="stat-value" style={{ color: 'var(--accent-teal)' }}>{Math.round((user?.scans || 0) * 0.73)}</div><div className="stat-label">Recyclable</div></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
