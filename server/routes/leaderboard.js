import express from 'express';
import db from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, (req, res) => {
  try {
    const users = [...db.data.users].sort((a,b) => b.points - a.points).slice(0, 20);

    const board = users.map((u, i) => {
      const scansCount = db.data.scans.filter(s => s.user_id === u.id).length;
      const eventsCount = db.data.event_participants.filter(e => e.user_id === u.id).length;
      
      const badges = [];
      if (scansCount >= 5) badges.push('🌊');
      if (scansCount >= 20) badges.push('♻️');
      if (eventsCount >= 5) badges.push('🌱');
      if (u.points >= 1000) badges.push('🏆');
      if (eventsCount >= 10) badges.push('🤝');
      if (u.points >= 2000) badges.push('⭐');

      return {
        rank: i + 1,
        id: u.id,
        name: u.name,
        avatar: u.avatar,
        points: u.points,
        badges: badges.length,
      };
    });

    res.json(board);
  } catch (err) {
    console.error('Get leaderboard error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
});

export default router;
