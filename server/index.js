import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

import authRoutes from './routes/auth.js';
import eventRoutes from './routes/events.js';
import scanRoutes from './routes/scans.js';
import recyclingRoutes from './routes/recycling.js';
import leaderboardRoutes from './routes/leaderboard.js';
import environmentRoutes from './routes/environment.js';

const app = express();
const PORT = process.env.PORT || 3001;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ─── MIDDLEWARE ─────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── API ROUTES ────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/scans', scanRoutes);
app.use('/api/recycling', recyclingRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/environment', environmentRoutes);

// ─── HEALTH CHECK ──────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── START ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🌊 CoastalGuard AI Server running on http://localhost:${PORT}`);
  console.log(`   API endpoints available at /api/*\n`);
});
