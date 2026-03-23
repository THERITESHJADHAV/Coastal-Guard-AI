import express from 'express';
import db from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, (req, res) => {
  const userJoined = db.data.event_participants.filter(p => p.user_id === req.user.id).map(p => p.event_id);
  
  const events = db.data.events.map(e => {
    const creator = db.data.users.find(u => u.id === e.created_by);
    const joined = db.data.event_participants.filter(p => p.event_id === e.id).length;
    return {
      ...e,
      creator_name: creator?.name || e.organizer,
      joined,
      isJoined: userJoined.includes(e.id)
    };
  }).sort((a,b) => new Date(a.date) - new Date(b.date));

  res.json(events);
});

router.post('/', authenticateToken, (req, res) => {
  const { title, date, time, location, description, category, capacity } = req.body;
  if (!title || !date || !time || !location) return res.status(400).json({ error: 'Required fields missing.' });

  const id = db.data.events.length ? Math.max(...db.data.events.map(e => e.id)) + 1 : 1;
  const organizer = db.data.users.find(u => u.id === req.user.id)?.name || 'User';

  const event = {
    id, title, date, time, location, organizer, description: description || '',
    category: category || 'cleanup', capacity: capacity || 50, created_by: req.user.id,
    created_at: new Date().toISOString()
  };

  db.data.events.push(event);
  
  // Update points
  const user = db.data.users.find(u => u.id === req.user.id);
  if (user) user.points += 30;
  
  db.data.activities.push({ id: Date.now(), user_id: req.user.id, type: 'event_create', title: `Created "${title}"`, points: 30, created_at: new Date().toISOString() });
  db.write();

  res.status(201).json({ ...event, joined: 0, isJoined: false });
});

router.post('/:id/join', authenticateToken, (req, res) => {
  const eventId = parseInt(req.params.id);
  const event = db.data.events.find(e => e.id === eventId);
  if (!event) return res.status(404).json({ error: 'Event not found.' });

  const existing = db.data.event_participants.find(p => p.event_id === eventId && p.user_id === req.user.id);
  if (existing) return res.status(409).json({ error: 'Already joined.' });

  const joinedCount = db.data.event_participants.filter(p => p.event_id === eventId).length;
  if (joinedCount >= event.capacity) return res.status(400).json({ error: 'Event is full.' });

  db.data.event_participants.push({ id: Date.now(), event_id: eventId, user_id: req.user.id, joined_at: new Date().toISOString() });
  
  const user = db.data.users.find(u => u.id === req.user.id);
  if (user) user.points += 50;
  
  db.data.activities.push({ id: Date.now()+1, user_id: req.user.id, type: 'event_join', title: `Joined "${event.title}"`, points: 50, created_at: new Date().toISOString() });
  db.write();

  res.json({ message: 'Joined successfully', points: 50 });
});

router.delete('/:id/leave', authenticateToken, (req, res) => {
  const eventId = parseInt(req.params.id);
  const idx = db.data.event_participants.findIndex(p => p.event_id === eventId && p.user_id === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'Not joined.' });

  db.data.event_participants.splice(idx, 1);
  const user = db.data.users.find(u => u.id === req.user.id);
  if (user) user.points = Math.max(0, user.points - 50);
  db.write();

  res.json({ message: 'Left successfully' });
});

export default router;
