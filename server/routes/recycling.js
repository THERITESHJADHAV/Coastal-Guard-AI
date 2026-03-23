import express from 'express';
import db from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, (req, res) => {
  const { type } = req.query;
  let centers = db.data.recycling_centers || [];

  if (type && type !== 'All') {
    centers = centers.filter(c => c.types.includes(type));
  }

  res.json(centers.map(c => ({
    ...c,
    types: typeof c.types === 'string' ? JSON.parse(c.types) : c.types,
  })));
});

export default router;
