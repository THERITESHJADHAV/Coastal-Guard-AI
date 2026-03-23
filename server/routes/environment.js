import express from 'express';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Base environmental values — simulated "live" data with realistic fluctuations
const BASE_ENV = {
  aqi: 78,
  waterScore: 62,
  temperature: 31,
  humidity: 74,
  windSpeed: 14,
  waveHeight: 0.8,
  visibility: 6.2,
  uvIndex: 9,
  plasticAlert: 50,
};

function getLabel(aqi) {
  if (aqi <= 50) return { label: 'Good', color: '#39d353' };
  if (aqi <= 100) return { label: 'Moderate', color: '#f59e0b' };
  if (aqi <= 150) return { label: 'Unhealthy (Sensitive)', color: '#ef4444' };
  return { label: 'Unhealthy', color: '#dc2626' };
}

function getWaterLabel(score) {
  if (score >= 80) return { label: 'Good', color: '#39d353' };
  if (score >= 50) return { label: 'Fair', color: '#3b82f6' };
  return { label: 'Poor', color: '#ef4444' };
}

// ─── GET LIVE ENVIRONMENTAL DATA ───────────────────────────────────────────────
router.get('/', authenticateToken, (req, res) => {
  try {
    // Add realistic fluctuations to simulate live sensor data
    const fluctuate = (base, range) => +(base + (Math.random() - 0.5) * range).toFixed(1);

    const aqi = Math.round(fluctuate(BASE_ENV.aqi, 20));
    const waterScore = Math.round(fluctuate(BASE_ENV.waterScore, 10));
    const temp = fluctuate(BASE_ENV.temperature, 3);
    const humidity = Math.round(fluctuate(BASE_ENV.humidity, 8));
    const windSpeed = fluctuate(BASE_ENV.windSpeed, 6);
    const waveHeight = fluctuate(BASE_ENV.waveHeight, 0.4);
    const visibility = fluctuate(BASE_ENV.visibility, 2);
    const uvIndex = Math.max(1, Math.min(11, Math.round(fluctuate(BASE_ENV.uvIndex, 3))));
    const plasticPct = Math.round(fluctuate(BASE_ENV.plasticAlert, 20));

    const tideOptions = ['Rising', 'Falling', 'High Tide', 'Low Tide'];
    const tideStatus = tideOptions[Math.floor(Date.now() / 3600000) % 4];

    const aqiInfo = getLabel(aqi);
    const waterInfo = getWaterLabel(waterScore);

    res.json({
      airQuality: { aqi, label: aqiInfo.label, color: aqiInfo.color },
      waterQuality: { score: waterScore, label: waterInfo.label, color: waterInfo.color },
      temperature: `${temp}°C`,
      humidity: `${humidity}%`,
      windSpeed: `${windSpeed} km/h`,
      waveHeight: `${waveHeight}m`,
      visibility: `${visibility} km`,
      uvIndex,
      plasticAlert: plasticPct <= 30 ? 'Low' : plasticPct <= 60 ? 'Medium' : 'High',
      plasticPct,
      tideStatus,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Environment error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
});

export default router;
