import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// ─── REGISTER ──────────────────────────────────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'All fields are required.' });

    const existing = db.data.users.find(u => u.email === email);
    if (existing) return res.status(409).json({ error: 'Email already registered.' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const avatar = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    
    const id = db.data.users.length ? Math.max(...db.data.users.map(u => u.id)) + 1 : 1;
    const user = { id, name, email, password: hashedPassword, avatar, points: 0, created_at: new Date().toISOString() };
    
    db.data.users.push(user);
    db.data.activities.push({ id: Date.now(), user_id: id, type: 'account', title: 'Account created', points: 0, created_at: user.created_at });
    db.write();

    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
    const { password: _, ...safeUser } = user;
    
    res.status(201).json({ token, user: { ...safeUser, scans: 0, events: 0, badges: [] } });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
});

// ─── LOGIN ─────────────────────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required.' });

    const user = db.data.users.find(u => u.email === email);
    if (!user) return res.status(401).json({ error: 'Invalid email or password.' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid email or password.' });

    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });

    const scans = db.data.scans.filter(s => s.user_id === user.id).length;
    const eventsCount = db.data.event_participants.filter(e => e.user_id === user.id).length;
    const badges = getBadges(user.points, scans, eventsCount);

    const { password: _, ...safeUser } = user;
    res.json({ token, user: { ...safeUser, scans, events: eventsCount, badges } });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
});

// ─── GET ME ────────────────────────────────────────────────────────────────────
router.get('/me', authenticateToken, (req, res) => {
  const user = db.data.users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found.' });

  const scans = db.data.scans.filter(s => s.user_id === user.id).length;
  const eventsCount = db.data.event_participants.filter(e => e.user_id === user.id).length;
  const badges = getBadges(user.points, scans, eventsCount);

  const { password: _, ...safeUser } = user;
  res.json({ ...safeUser, scans, events: eventsCount, badges });
});

function getBadges(points, scans, events) {
  const badges = [];
  if (scans >= 5) badges.push('🌊');
  if (scans >= 20) badges.push('♻️');
  if (events >= 5) badges.push('🌱');
  if (points >= 1000) badges.push('🏆');
  if (events >= 10) badges.push('🤝');
  if (points >= 2000) badges.push('⭐');
  return badges;
}

export default router;
