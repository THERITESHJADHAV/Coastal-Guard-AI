import { useState, useEffect } from 'react';
import { getEvents, createEvent, joinEvent, leaveEvent } from '../services/api';

export default function EventsPage({ addToast, refreshUser }) {
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState('all');
  const [modal, setModal] = useState(null);
  const [createMode, setCreateMode] = useState(false);
  const [form, setForm] = useState({ title: '', date: '', time: '', location: '', description: '', category: 'cleanup', capacity: 50 });
  const [loading, setLoading] = useState(true);

  const CATS = ['all', 'cleanup', 'survey', 'workshop', 'recycling'];
  const CAT_COLORS = { cleanup: 'cyan', survey: 'purple', workshop: 'amber', recycling: 'green' };

  const fetchEvents = async () => {
    try {
      const data = await getEvents();
      setEvents(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => { fetchEvents(); }, []);

  const filtered = filter === 'all' ? events : events.filter(e => e.category === filter);

  const handleJoin = async (ev) => {
    if (ev.isJoined) { addToast('error', 'Already joined this event.'); return; }
    try {
      await joinEvent(ev.id);
      addToast('success', `+50 pts! Registered for "${ev.title}"`);
      refreshUser();
      await fetchEvents();
      setModal(null);
    } catch (err) {
      addToast('error', err.message);
    }
  };

  const handleLeave = async (ev) => {
    try {
      await leaveEvent(ev.id);
      addToast('success', `Left "${ev.title}"`);
      refreshUser();
      await fetchEvents();
    } catch (err) {
      addToast('error', err.message);
    }
  };

  const handleCreate = async () => {
    if (!form.title || !form.date || !form.time || !form.location) {
      addToast('error', 'Please fill in all required fields.');
      return;
    }
    try {
      await createEvent(form);
      addToast('success', 'Event created successfully! +30 pts');
      refreshUser();
      setCreateMode(false);
      setForm({ title: '', date: '', time: '', location: '', description: '', category: 'cleanup', capacity: 50 });
      await fetchEvents();
    } catch (err) {
      addToast('error', err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Community Events 📅</div>
          <div className="page-subtitle">Clean-up drives, surveys and sustainability workshops</div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setCreateMode(true)}>+ Create Event</button>
      </div>

      <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
        {CATS.map(c => (
          <button key={c} className={`btn btn-sm ${filter === c ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter(c)}>
            {c.charAt(0).toUpperCase() + c.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))', gap: 16 }}>
          {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 250 }} />)}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))', gap: 16 }}>
          {filtered.map(ev => {
            const d = new Date(ev.date);
            const mon = d.toLocaleString('default', { month: 'short' }).toUpperCase();
            const day = d.getDate();
            const pct = Math.round((ev.joined / ev.capacity) * 100);
            return (
              <div key={ev.id} className="event-card">
                <div className="event-header">
                  <div className="event-date-box">
                    <div className="event-month">{mon}</div>
                    <div className="event-day">{day}</div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="event-title">{ev.title}</div>
                    <div className="event-org">by {ev.organizer}</div>
                  </div>
                </div>
                <div className="event-meta">
                  <span>🕐 {ev.time}</span>
                  <span>📌 {ev.location.split(',')[0]}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 12, lineHeight: 1.6 }}>{ev.description}</div>
                <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                  <span className={`badge badge-${CAT_COLORS[ev.category] || 'cyan'}`}>{ev.category}</span>
                  {ev.isJoined && <span className="badge badge-green">✓ Registered</span>}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{ev.joined} / {ev.capacity} participants</div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <button className="btn btn-outline btn-sm" onClick={() => setModal(ev)}>Details</button>
                  {ev.isJoined ? (
                    <button className="btn btn-danger btn-sm" style={{ flex: 1 }} onClick={() => handleLeave(ev)}>Leave Event</button>
                  ) : (
                    <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => handleJoin(ev)}>Join Event  +50pts</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Event Detail Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-title">{modal.title}</div>
            <div className="modal-sub">Organized by {modal.organizer}</div>
            <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16, flexWrap: 'wrap' }}>
              <span>📅 {modal.date}</span><span>🕐 {modal.time}</span><span>📌 {modal.location}</span>
            </div>
            <div style={{ fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.7, marginBottom: 20 }}>{modal.description}</div>
            <div style={{ background: 'var(--bg-card2)', borderRadius: 8, padding: 12, marginBottom: 20 }}>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6 }}>Capacity: {modal.joined} / {modal.capacity}</div>
              <div className="progress-bar" style={{ height: 8 }}><div className="progress-fill" style={{ width: `${Math.round((modal.joined / modal.capacity) * 100)}%` }} /></div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-outline" onClick={() => setModal(null)}>Close</button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => handleJoin(modal)} disabled={modal.isJoined}>
                {modal.isJoined ? '✓ Already Registered' : '🎯 Join — Earn 50 Points'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Event Modal */}
      {createMode && (
        <div className="modal-overlay" onClick={() => setCreateMode(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Create New Event</div>
            <div className="modal-sub">Organize a clean-up drive or sustainability workshop</div>
            <div className="form-group"><label className="label">Event Title</label><input className="input" placeholder="E.g. Marine Drive Clean-Up Drive" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></div>
            <div className="grid-2">
              <div className="form-group"><label className="label">Date</label><input className="input" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></div>
              <div className="form-group"><label className="label">Time</label><input className="input" type="time" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} /></div>
            </div>
            <div className="form-group"><label className="label">Location</label><input className="input" placeholder="E.g. Marine Drive, Mumbai" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} /></div>
            <div className="grid-2">
              <div className="form-group">
                <label className="label">Category</label>
                <select className="input" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  <option value="cleanup">Cleanup</option>
                  <option value="survey">Survey</option>
                  <option value="workshop">Workshop</option>
                  <option value="recycling">Recycling</option>
                </select>
              </div>
              <div className="form-group"><label className="label">Capacity</label><input className="input" type="number" value={form.capacity} onChange={e => setForm({ ...form, capacity: parseInt(e.target.value) || 50 })} /></div>
            </div>
            <div className="form-group"><label className="label">Description</label><textarea className="input" rows={3} placeholder="Describe your event…" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ resize: 'vertical' }} /></div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-outline" onClick={() => setCreateMode(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleCreate}>🚀 Submit Event</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
