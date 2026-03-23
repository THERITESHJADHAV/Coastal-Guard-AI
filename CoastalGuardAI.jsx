import { useState, useEffect, useRef, useCallback } from "react";

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const MOCK_USERS = [
  { id: "u1", name: "Priya Sharma", email: "priya@example.com", password: "pass123", avatar: "PS", points: 1240, badges: ["🌊","♻️","🌱"], scans: 34, events: 8 },
  { id: "u2", name: "Arjun Mehta", email: "arjun@example.com", password: "pass123", avatar: "AM", points: 980, badges: ["🌊","♻️"], scans: 22, events: 6 },
  { id: "u3", name: "Sneha Kulkarni", email: "sneha@example.com", password: "pass123", avatar: "SK", points: 860, badges: ["🌱"], scans: 18, events: 5 },
];

const LEADERBOARD = [
  { rank: 1, name: "Priya Sharma", points: 1240, avatar: "PS", badges: 3 },
  { rank: 2, name: "Arjun Mehta", points: 980, avatar: "AM", badges: 2 },
  { rank: 3, name: "Sneha Kulkarni", points: 860, avatar: "SK", badges: 1 },
  { rank: 4, name: "Rahul Desai", points: 740, avatar: "RD", badges: 1 },
  { rank: 5, name: "Kavita Nair", points: 620, avatar: "KN", badges: 1 },
  { rank: 6, name: "Vikram Patil", points: 510, avatar: "VP", badges: 0 },
  { rank: 7, name: "Ananya Joshi", points: 430, avatar: "AJ", badges: 0 },
  { rank: 8, name: "Dev Shetty", points: 310, avatar: "DS", badges: 0 },
];

const EVENTS = [
  { id: "e1", title: "Worli Sea Face Clean-Up Drive", date: "2026-04-05", time: "07:00 AM", location: "Worli Sea Face, Mumbai", organizer: "Mumbai Coastal NGO", joined: 47, capacity: 100, category: "cleanup", desc: "Join us for a morning cleanup of Worli Sea Face. Gloves, bags and refreshments provided." },
  { id: "e2", title: "Bandra-Kurla Mangrove Walk & Survey", date: "2026-04-12", time: "06:30 AM", location: "BKC Mangrove Belt, Mumbai", organizer: "EcoMumbai Foundation", joined: 23, capacity: 50, category: "survey", desc: "Document mangrove health along the coastal road's protected belt with expert naturalists." },
  { id: "e3", title: "Marine Life Awareness Workshop", date: "2026-04-19", time: "10:00 AM", location: "Nariman Point, Mumbai", organizer: "Sea Warriors India", joined: 68, capacity: 80, category: "workshop", desc: "Learn about marine biodiversity affected by coastal construction. Includes guided snorkeling." },
  { id: "e4", title: "Recycling Drive — Haji Ali to Worli", date: "2026-04-26", time: "08:00 AM", location: "Haji Ali Coastal Stretch", organizer: "Green Mumbai Initiative", joined: 31, capacity: 60, category: "recycling", desc: "Community recycling drive collecting plastic and e-waste along the coastal road stretch." },
  { id: "e5", title: "Coastal Photography & Documentation", date: "2026-05-03", time: "05:30 AM", location: "Marine Drive, Mumbai", organizer: "Mumbai Photo Collective", joined: 15, capacity: 25, category: "survey", desc: "Document environmental changes along the coastal road project for archival and advocacy." },
];

const RECYCLING_CENTERS = [
  { id: "r1", name: "Dharavi Recycling Hub", distance: "2.3 km", address: "90 Feet Road, Dharavi", types: ["Plastic", "Metal", "E-Waste"], rating: 4.7, hours: "Mon–Sat, 8AM–6PM", lat: 19.0461, lng: 72.8570 },
  { id: "r2", name: "Worli Eco Station", distance: "1.1 km", address: "Annie Besant Road, Worli", types: ["Glass", "Paper", "Plastic"], rating: 4.5, hours: "Daily, 7AM–8PM", lat: 19.0176, lng: 72.8179 },
  { id: "r3", name: "BKC Green Point", distance: "3.7 km", address: "G Block, Bandra Kurla Complex", types: ["E-Waste", "Batteries", "Metal"], rating: 4.3, hours: "Mon–Fri, 9AM–5PM", lat: 19.0659, lng: 72.8690 },
  { id: "r4", name: "Chembur Waste Exchange", distance: "5.2 km", address: "R.C. Marg, Chembur", types: ["Plastic", "Paper", "Cardboard"], rating: 4.1, hours: "Mon–Sat, 8AM–7PM", lat: 19.0617, lng: 72.9041 },
  { id: "r5", name: "Lower Parel Eco Kiosk", distance: "0.8 km", address: "Senapati Bapat Marg, Lower Parel", types: ["Plastic", "Glass", "Cans"], rating: 4.6, hours: "Daily, 6AM–9PM", lat: 19.0059, lng: 72.8337 },
];

const ENV_DATA = {
  airQuality: { aqi: 78, label: "Moderate", color: "#f59e0b" },
  waterQuality: { score: 62, label: "Fair", color: "#3b82f6" },
  temperature: "31°C",
  humidity: "74%",
  windSpeed: "14 km/h",
  waveHeight: "0.8m",
  visibility: "6.2 km",
  uvIndex: 9,
  plasticAlert: "Medium",
  tideStatus: "Rising",
};

const WASTE_DB = {
  plastic: { recyclable: true, category: "Plastic", color: "#3b82f6", disposal: ["Rinse and dry before placing in blue recycling bin", "Remove caps and labels if possible", "Nearest drop-off: Worli Eco Station (1.1 km)"], tips: "Plastic takes 400–1000 years to decompose. Recycling saves 70% of the energy used to produce new plastic." },
  glass: { recyclable: true, category: "Glass", color: "#10b981", disposal: ["Place in green glass recycling bin", "Do not break — whole bottles preferred", "Nearest drop-off: Worli Eco Station (1.1 km)"], tips: "Glass is 100% recyclable and can be recycled endlessly without quality loss." },
  metal: { recyclable: true, category: "Metal / Aluminium", color: "#6366f1", disposal: ["Crush aluminium cans to save space", "Place in recycling bin or metal scrap dealer", "Nearest drop-off: Dharavi Recycling Hub (2.3 km)"], tips: "Recycling aluminium saves 95% of the energy needed to produce new aluminium from bauxite." },
  paper: { recyclable: true, category: "Paper / Cardboard", color: "#f59e0b", disposal: ["Keep dry — wet paper is not recyclable", "Flatten cardboard boxes", "Nearest drop-off: Chembur Waste Exchange (5.2 km)"], tips: "One tonne of recycled paper saves 17 trees, 7,000 gallons of water, and 3 cubic yards of landfill space." },
  food: { recyclable: false, category: "Food Waste / Organic", color: "#84cc16", disposal: ["Use a compost bin for food scraps", "Mix with dry leaves/soil for home composting", "Check MCGM green bin schedule in your area"], tips: "Composting food waste reduces methane emissions from landfills — a major greenhouse gas contributor." },
  ewaste: { recyclable: true, category: "E-Waste / Electronics", color: "#ef4444", disposal: ["NEVER put in regular bins — contains toxins", "Nearest e-waste drop-off: BKC Green Point (3.7 km)", "Many electronics brands offer free take-back programs"], tips: "E-waste contains lead, mercury, and cadmium. Proper disposal prevents soil and water contamination." },
  hazardous: { recyclable: false, category: "Hazardous Waste", color: "#dc2626", disposal: ["Store in original container, sealed tightly", "Contact MCGM Hazardous Waste helpline: 1800-22-4700", "Never pour chemicals down drains or in regular bins"], tips: "Hazardous waste includes paints, batteries, solvents, and pesticides. Improper disposal is a criminal offence." },
  general: { recyclable: false, category: "General Waste", color: "#6b7280", disposal: ["Place in black/grey general waste bin", "Consider if any parts are separately recyclable", "Reduce purchases to minimize general waste"], tips: "General waste ends up in landfills. The best approach: Refuse → Reduce → Reuse → Recycle → Recover." },
};

// ─── STYLES ──────────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;1,400&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg-deep: #040d18;
    --bg-panel: #071828;
    --bg-card: #0a1f33;
    --bg-card2: #0d2640;
    --border: #1a3a55;
    --border-glow: #0e5a8a;
    --accent-cyan: #00d4ff;
    --accent-teal: #00b89c;
    --accent-green: #39d353;
    --accent-amber: #f5a623;
    --accent-red: #ff4757;
    --accent-purple: #7c5af0;
    --text-primary: #e8f4fd;
    --text-secondary: #7ba8c4;
    --text-muted: #3d6a87;
    --glow-cyan: 0 0 20px rgba(0, 212, 255, 0.3);
    --glow-teal: 0 0 20px rgba(0, 184, 156, 0.3);
    --font-display: 'Syne', sans-serif;
    --font-body: 'DM Sans', sans-serif;
  }

  html, body { height: 100%; background: var(--bg-deep); color: var(--text-primary); font-family: var(--font-body); overflow-x: hidden; }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: var(--bg-deep); }
  ::-webkit-scrollbar-thumb { background: var(--border-glow); border-radius: 2px; }

  .app-shell { display: flex; min-height: 100vh; }

  /* SIDEBAR */
  .sidebar {
    width: 240px; min-height: 100vh; background: var(--bg-panel);
    border-right: 1px solid var(--border); display: flex; flex-direction: column;
    position: fixed; top: 0; left: 0; z-index: 100; transition: transform 0.3s ease;
  }
  .sidebar-logo { padding: 20px 20px 16px; border-bottom: 1px solid var(--border); }
  .logo-badge { display: flex; align-items: center; gap: 10px; }
  .logo-icon { width: 36px; height: 36px; background: linear-gradient(135deg, #00d4ff, #00b89c); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
  .logo-text { font-family: var(--font-display); font-size: 13px; font-weight: 700; color: var(--text-primary); line-height: 1.2; }
  .logo-sub { font-size: 10px; color: var(--text-secondary); font-weight: 400; letter-spacing: 0.05em; }

  .nav-section { padding: 12px 12px 0; }
  .nav-label { font-size: 9px; font-weight: 700; letter-spacing: 0.15em; color: var(--text-muted); text-transform: uppercase; padding: 0 8px 8px; }
  .nav-item {
    display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-radius: 8px;
    cursor: pointer; margin-bottom: 2px; transition: all 0.2s; font-size: 13.5px; color: var(--text-secondary); font-weight: 500;
    border: 1px solid transparent;
  }
  .nav-item:hover { background: var(--bg-card); color: var(--text-primary); }
  .nav-item.active { background: linear-gradient(135deg, rgba(0,212,255,0.1), rgba(0,184,156,0.1)); color: var(--accent-cyan); border-color: rgba(0,212,255,0.2); }
  .nav-item .nav-icon { font-size: 16px; width: 20px; text-align: center; }
  .nav-badge { margin-left: auto; background: var(--accent-red); color: white; font-size: 9px; padding: 1px 5px; border-radius: 10px; font-weight: 700; }

  .sidebar-footer { margin-top: auto; padding: 12px; border-top: 1px solid var(--border); }
  .user-chip { display: flex; align-items: center; gap: 10px; padding: 8px; border-radius: 8px; cursor: pointer; }
  .user-chip:hover { background: var(--bg-card); }
  .avatar { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, #00d4ff, #7c5af0); display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; color: white; flex-shrink: 0; }
  .avatar-lg { width: 48px; height: 48px; font-size: 16px; }
  .user-info { flex: 1; min-width: 0; }
  .user-name { font-size: 12px; font-weight: 600; color: var(--text-primary); truncate; }
  .user-pts { font-size: 10px; color: var(--accent-cyan); }

  /* MAIN */
  .main-content { margin-left: 240px; flex: 1; padding: 24px; min-height: 100vh; }
  .page-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 24px; gap: 16px; }
  .page-title { font-family: var(--font-display); font-size: 24px; font-weight: 800; color: var(--text-primary); }
  .page-subtitle { font-size: 13px; color: var(--text-secondary); margin-top: 4px; }

  /* CARDS */
  .card { background: var(--bg-card); border: 1px solid var(--border); border-radius: 14px; padding: 20px; }
  .card-sm { padding: 14px; }
  .card-glow { box-shadow: 0 0 30px rgba(0,212,255,0.06); border-color: rgba(0,212,255,0.15); }
  .card-title { font-family: var(--font-display); font-size: 13px; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 14px; }

  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; }
  .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }

  /* STAT CARD */
  .stat-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: 12px; padding: 16px; position: relative; overflow: hidden; }
  .stat-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px; background: linear-gradient(90deg, var(--accent-cyan), var(--accent-teal)); }
  .stat-value { font-family: var(--font-display); font-size: 28px; font-weight: 800; color: var(--text-primary); }
  .stat-label { font-size: 11px; color: var(--text-secondary); margin-top: 4px; font-weight: 500; }
  .stat-icon { position: absolute; top: 16px; right: 16px; font-size: 22px; opacity: 0.6; }
  .stat-change { font-size: 11px; margin-top: 6px; font-weight: 600; }
  .change-up { color: var(--accent-green); }
  .change-down { color: var(--accent-red); }

  /* ENV METRIC */
  .env-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px; }
  .env-tile { background: var(--bg-card2); border: 1px solid var(--border); border-radius: 10px; padding: 14px; text-align: center; }
  .env-val { font-family: var(--font-display); font-size: 20px; font-weight: 800; }
  .env-key { font-size: 10px; color: var(--text-secondary); margin-top: 3px; text-transform: uppercase; letter-spacing: 0.08em; }

  /* GAUGE */
  .gauge-row { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }
  .gauge-label { font-size: 12px; color: var(--text-secondary); width: 100px; flex-shrink: 0; }
  .gauge-bar { flex: 1; height: 6px; background: var(--bg-panel); border-radius: 3px; overflow: hidden; }
  .gauge-fill { height: 100%; border-radius: 3px; transition: width 0.8s ease; }
  .gauge-val { font-size: 12px; font-weight: 600; width: 40px; text-align: right; flex-shrink: 0; }

  /* BUTTONS */
  .btn { display: inline-flex; align-items: center; gap: 7px; padding: 9px 18px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; border: none; font-family: var(--font-body); transition: all 0.2s; }
  .btn-primary { background: linear-gradient(135deg, #00d4ff, #00b89c); color: #040d18; }
  .btn-primary:hover { opacity: 0.9; transform: translateY(-1px); box-shadow: 0 4px 15px rgba(0,212,255,0.3); }
  .btn-outline { background: transparent; border: 1px solid var(--border); color: var(--text-secondary); }
  .btn-outline:hover { border-color: var(--accent-cyan); color: var(--accent-cyan); }
  .btn-danger { background: rgba(255,71,87,0.1); border: 1px solid rgba(255,71,87,0.3); color: var(--accent-red); }
  .btn-sm { padding: 6px 12px; font-size: 12px; }
  .btn-full { width: 100%; justify-content: center; }
  .btn:disabled { opacity: 0.5; cursor: not-allowed; }

  /* BADGE */
  .badge { display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; }
  .badge-cyan { background: rgba(0,212,255,0.1); color: var(--accent-cyan); border: 1px solid rgba(0,212,255,0.2); }
  .badge-green { background: rgba(57,211,83,0.1); color: var(--accent-green); border: 1px solid rgba(57,211,83,0.2); }
  .badge-amber { background: rgba(245,166,35,0.1); color: var(--accent-amber); border: 1px solid rgba(245,166,35,0.2); }
  .badge-red { background: rgba(255,71,87,0.1); color: var(--accent-red); border: 1px solid rgba(255,71,87,0.2); }
  .badge-purple { background: rgba(124,90,240,0.1); color: var(--accent-purple); border: 1px solid rgba(124,90,240,0.2); }

  /* INPUT */
  .input { width: 100%; padding: 10px 14px; background: var(--bg-panel); border: 1px solid var(--border); border-radius: 8px; color: var(--text-primary); font-size: 14px; font-family: var(--font-body); outline: none; transition: border-color 0.2s; }
  .input:focus { border-color: var(--accent-cyan); box-shadow: 0 0 0 3px rgba(0,212,255,0.08); }
  .input::placeholder { color: var(--text-muted); }
  .label { font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-bottom: 6px; display: block; }

  /* AUTH SCREEN */
  .auth-screen { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: var(--bg-deep); position: relative; overflow: hidden; }
  .auth-bg { position: absolute; inset: 0; background: radial-gradient(ellipse at 20% 50%, rgba(0,212,255,0.06) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(0,184,156,0.06) 0%, transparent 50%); }
  .auth-waves { position: absolute; bottom: 0; left: 0; right: 0; height: 200px; opacity: 0.15; }
  .auth-card { position: relative; z-index: 1; width: 420px; background: var(--bg-panel); border: 1px solid var(--border); border-radius: 20px; padding: 36px; }
  .auth-logo { text-align: center; margin-bottom: 28px; }
  .auth-icon { width: 56px; height: 56px; background: linear-gradient(135deg, #00d4ff, #00b89c); border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 28px; margin: 0 auto 12px; }
  .auth-title { font-family: var(--font-display); font-size: 22px; font-weight: 800; color: var(--text-primary); }
  .auth-sub { font-size: 13px; color: var(--text-secondary); margin-top: 4px; }
  .form-group { margin-bottom: 16px; }
  .auth-divider { display: flex; align-items: center; gap: 12px; margin: 20px 0; }
  .auth-divider::before, .auth-divider::after { content: ''; flex: 1; height: 1px; background: var(--border); }
  .auth-divider span { font-size: 11px; color: var(--text-muted); }
  .auth-switch { text-align: center; margin-top: 20px; font-size: 13px; color: var(--text-secondary); }
  .auth-switch a { color: var(--accent-cyan); cursor: pointer; font-weight: 600; }
  .error-msg { background: rgba(255,71,87,0.1); border: 1px solid rgba(255,71,87,0.2); border-radius: 8px; padding: 10px 14px; font-size: 13px; color: var(--accent-red); margin-bottom: 16px; }

  /* WASTE SCANNER */
  .upload-zone { border: 2px dashed var(--border); border-radius: 12px; padding: 40px; text-align: center; cursor: pointer; transition: all 0.2s; position: relative; }
  .upload-zone:hover, .upload-zone.drag { border-color: var(--accent-cyan); background: rgba(0,212,255,0.03); }
  .upload-icon { font-size: 40px; margin-bottom: 12px; }
  .upload-text { font-size: 14px; color: var(--text-secondary); }
  .upload-hint { font-size: 12px; color: var(--text-muted); margin-top: 6px; }
  .upload-input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
  .preview-img { width: 100%; max-height: 240px; object-fit: cover; border-radius: 10px; border: 1px solid var(--border); }
  .result-card { background: var(--bg-card2); border-radius: 12px; padding: 20px; margin-top: 16px; }
  .result-category { font-family: var(--font-display); font-size: 20px; font-weight: 800; margin-bottom: 8px; }
  .result-recyclable { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; margin-bottom: 16px; }
  .disposal-list { list-style: none; display: flex; flex-direction: column; gap: 8px; }
  .disposal-item { display: flex; align-items: flex-start; gap: 8px; font-size: 13px; color: var(--text-secondary); }
  .disposal-item::before { content: '→'; color: var(--accent-cyan); flex-shrink: 0; }
  .tip-box { background: rgba(0,184,156,0.08); border: 1px solid rgba(0,184,156,0.2); border-radius: 8px; padding: 12px; margin-top: 14px; font-size: 12px; color: var(--text-secondary); }

  /* EVENTS */
  .event-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: 12px; padding: 18px; transition: border-color 0.2s; }
  .event-card:hover { border-color: var(--border-glow); }
  .event-header { display: flex; gap: 12px; margin-bottom: 12px; }
  .event-date-box { background: var(--bg-panel); border: 1px solid var(--border); border-radius: 8px; padding: 8px 12px; text-align: center; flex-shrink: 0; min-width: 52px; }
  .event-month { font-size: 9px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--accent-cyan); font-weight: 700; }
  .event-day { font-family: var(--font-display); font-size: 22px; font-weight: 800; color: var(--text-primary); line-height: 1; }
  .event-title { font-family: var(--font-display); font-size: 15px; font-weight: 700; color: var(--text-primary); margin-bottom: 4px; }
  .event-org { font-size: 12px; color: var(--accent-cyan); }
  .event-meta { display: flex; gap: 16px; font-size: 12px; color: var(--text-secondary); margin-bottom: 12px; }
  .event-meta span { display: flex; align-items: center; gap: 5px; }
  .progress-bar { height: 4px; background: var(--bg-panel); border-radius: 2px; overflow: hidden; margin: 8px 0; }
  .progress-fill { height: 100%; border-radius: 2px; background: linear-gradient(90deg, var(--accent-cyan), var(--accent-teal)); }

  /* RECYCLING */
  .center-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: 12px; padding: 16px; display: flex; gap: 14px; transition: border-color 0.2s; cursor: pointer; }
  .center-card:hover, .center-card.selected { border-color: var(--accent-cyan); }
  .center-pin { width: 40px; height: 40px; background: rgba(0,212,255,0.1); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0; }
  .center-name { font-weight: 700; font-size: 14px; color: var(--text-primary); margin-bottom: 3px; }
  .center-addr { font-size: 12px; color: var(--text-secondary); margin-bottom: 6px; }
  .center-chips { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 6px; }
  .chip { font-size: 10px; padding: 2px 7px; border-radius: 4px; background: var(--bg-panel); border: 1px solid var(--border); color: var(--text-secondary); }
  .center-dist { font-size: 12px; font-weight: 700; color: var(--accent-teal); margin-left: auto; flex-shrink: 0; }

  /* MAP PLACEHOLDER */
  .map-box { background: var(--bg-card2); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; position: relative; }
  .map-placeholder { display: flex; align-items: center; justify-content: center; flex-direction: column; height: 100%; min-height: 300px; gap: 12px; }
  .map-pin-dot { width: 12px; height: 12px; border-radius: 50%; background: var(--accent-cyan); box-shadow: 0 0 12px var(--accent-cyan); animation: pulse 2s infinite; }
  @keyframes pulse { 0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.5); opacity: 0.6; } }
  .map-grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(0,212,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.05) 1px, transparent 1px); background-size: 40px 40px; }

  /* LEADERBOARD */
  .lb-row { display: flex; align-items: center; gap: 14px; padding: 12px 0; border-bottom: 1px solid var(--border); }
  .lb-row:last-child { border-bottom: none; }
  .lb-rank { font-family: var(--font-display); font-size: 16px; font-weight: 800; width: 28px; text-align: center; flex-shrink: 0; }
  .rank-gold { color: #f59e0b; }
  .rank-silver { color: #94a3b8; }
  .rank-bronze { color: #d97706; }
  .lb-points { margin-left: auto; font-family: var(--font-display); font-size: 16px; font-weight: 700; color: var(--accent-cyan); flex-shrink: 0; }
  .lb-badges { font-size: 14px; }

  /* IMPACT TRACKER */
  .impact-ring { position: relative; width: 120px; height: 120px; flex-shrink: 0; }
  .impact-center { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; flex-direction: column; }
  .impact-num { font-family: var(--font-display); font-size: 24px; font-weight: 800; color: var(--text-primary); }
  .impact-unit { font-size: 10px; color: var(--text-secondary); }
  .activity-item { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--border); }
  .activity-item:last-child { border-bottom: none; }
  .activity-icon { width: 34px; height: 34px; border-radius: 9px; display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; }
  .activity-title { font-size: 13px; font-weight: 600; color: var(--text-primary); }
  .activity-time { font-size: 11px; color: var(--text-muted); }
  .activity-pts { margin-left: auto; font-size: 13px; font-weight: 700; color: var(--accent-green); flex-shrink: 0; }

  /* LOADING */
  .spin { animation: spin 1s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .loading-dots::after { content: '...'; animation: dots 1.5s infinite; }
  @keyframes dots { 0% { content: '.'; } 50% { content: '..'; } 100% { content: '...'; } }

  /* TOAST */
  .toast-container { position: fixed; top: 20px; right: 20px; z-index: 9999; display: flex; flex-direction: column; gap: 8px; }
  .toast { background: var(--bg-card2); border: 1px solid var(--border); border-radius: 10px; padding: 12px 16px; font-size: 13px; display: flex; align-items: center; gap: 10px; max-width: 320px; animation: slideIn 0.3s ease; box-shadow: 0 8px 32px rgba(0,0,0,0.3); }
  .toast-success { border-color: rgba(57,211,83,0.3); }
  .toast-error { border-color: rgba(255,71,87,0.3); }
  @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }

  /* MODAL */
  .modal-overlay { position: fixed; inset: 0; background: rgba(4,13,24,0.85); backdrop-filter: blur(4px); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; }
  .modal-box { background: var(--bg-panel); border: 1px solid var(--border); border-radius: 16px; padding: 28px; width: 100%; max-width: 520px; max-height: 90vh; overflow-y: auto; }
  .modal-title { font-family: var(--font-display); font-size: 18px; font-weight: 800; color: var(--text-primary); margin-bottom: 4px; }
  .modal-sub { font-size: 13px; color: var(--text-secondary); margin-bottom: 20px; }

  /* POINTS ANIMATION */
  .pts-flash { animation: ptsPop 0.6s ease; }
  @keyframes ptsPop { 0% { transform: scale(1); } 50% { transform: scale(1.2); color: #39d353; } 100% { transform: scale(1); } }

  /* TABS */
  .tabs { display: flex; gap: 4px; background: var(--bg-panel); border: 1px solid var(--border); border-radius: 10px; padding: 4px; margin-bottom: 20px; }
  .tab { flex: 1; text-align: center; padding: 8px; border-radius: 7px; font-size: 12px; font-weight: 600; cursor: pointer; color: var(--text-secondary); transition: all 0.2s; }
  .tab.active { background: var(--bg-card2); color: var(--text-primary); border: 1px solid var(--border); }

  /* RESPONSIVE */
  @media (max-width: 900px) {
    .sidebar { transform: translateX(-100%); }
    .sidebar.open { transform: translateX(0); }
    .main-content { margin-left: 0; padding: 16px; }
    .env-grid { grid-template-columns: repeat(2, 1fr); }
    .grid-4 { grid-template-columns: repeat(2, 1fr); }
    .grid-3 { grid-template-columns: 1fr; }
    .grid-2 { grid-template-columns: 1fr; }
  }

  /* LIVE DOT */
  .live-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--accent-green); animation: pulse 2s infinite; display: inline-block; }

  /* WAVE DECORATION */
  .wave-deco { opacity: 0.07; position: absolute; bottom: 0; left: 0; right: 0; pointer-events: none; }

  /* CHART BARS */
  .bar-chart { display: flex; align-items: flex-end; gap: 6px; height: 100px; padding-top: 8px; }
  .bar-col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .bar { width: 100%; border-radius: 4px 4px 0 0; transition: height 0.5s ease; min-height: 4px; }
  .bar-lbl { font-size: 9px; color: var(--text-muted); }
`;

// ─── TOAST SYSTEM ──────────────────────────────────────────────────────────────
function ToastContainer({ toasts }) {
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          <span>{t.type === "success" ? "✅" : t.type === "error" ? "❌" : "ℹ️"}</span>
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

// ─── AUTH SCREEN ───────────────────────────────────────────────────────────────
function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    setError(""); setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    if (mode === "login") {
      const u = MOCK_USERS.find(u => u.email === form.email && u.password === form.password);
      if (u) onLogin(u);
      else setError("Invalid email or password. Try priya@example.com / pass123");
    } else {
      if (!form.name || !form.email || !form.password) { setError("All fields required."); setLoading(false); return; }
      const newUser = { id: "u_new", name: form.name, email: form.email, password: form.password, avatar: form.name.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2), points: 0, badges: [], scans: 0, events: 0 };
      onLogin(newUser);
    }
    setLoading(false);
  };

  return (
    <div className="auth-screen">
      <div className="auth-bg" />
      <svg className="auth-waves" viewBox="0 0 1440 200" preserveAspectRatio="none">
        <path d="M0,100 C360,160 720,40 1080,100 C1260,130 1380,80 1440,100 L1440,200 L0,200 Z" fill="url(#wg)" />
        <defs><linearGradient id="wg" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#00d4ff"/><stop offset="100%" stopColor="#00b89c"/></linearGradient></defs>
      </svg>
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-icon">🌊</div>
          <div className="auth-title">CoastalGuard AI</div>
          <div className="auth-sub">Mumbai Coastal Road — Environmental Platform</div>
        </div>
        <div className="tabs">
          <div className={`tab ${mode==="login"?"active":""}`} onClick={()=>{setMode("login");setError("");}}>Sign In</div>
          <div className={`tab ${mode==="signup"?"active":""}`} onClick={()=>{setMode("signup");setError("");}}>Create Account</div>
        </div>
        {error && <div className="error-msg">{error}</div>}
        {mode === "signup" && (
          <div className="form-group">
            <label className="label">Full Name</label>
            <input className="input" placeholder="Your full name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} />
          </div>
        )}
        <div className="form-group">
          <label className="label">Email Address</label>
          <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} onKeyDown={e=>e.key==="Enter"&&handle()} />
        </div>
        <div className="form-group">
          <label className="label">Password</label>
          <input className="input" type="password" placeholder="••••••••" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} onKeyDown={e=>e.key==="Enter"&&handle()} />
        </div>
        <button className="btn btn-primary btn-full" onClick={handle} disabled={loading}>
          {loading ? <span>⏳ Please wait…</span> : mode === "login" ? "🔐 Sign In" : "🌱 Create Account"}
        </button>
        <div className="auth-switch">
          {mode === "login" ? <>No account? <a onClick={()=>setMode("signup")}>Sign up free</a></> : <>Already a member? <a onClick={()=>setMode("login")}>Sign in</a></>}
        </div>
        <div className="auth-divider"><span>Demo credentials</span></div>
        <div style={{fontSize:12,color:"var(--text-muted)",textAlign:"center"}}>priya@example.com / pass123</div>
      </div>
    </div>
  );
}

// ─── SIDEBAR ───────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { id: "dashboard", icon: "🏠", label: "Dashboard" },
  { id: "scanner", icon: "♻️", label: "Waste Scanner" },
  { id: "locator", icon: "📍", label: "Recycling Locator" },
  { id: "events", icon: "📅", label: "Community Events" },
  { id: "impact", icon: "📊", label: "My Impact" },
  { id: "leaderboard", icon: "🏆", label: "Leaderboard" },
];

function Sidebar({ user, active, setActive, onLogout }) {
  return (
    <nav className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-badge">
          <div className="logo-icon">🌊</div>
          <div>
            <div className="logo-text">CoastalGuard AI</div>
            <div className="logo-sub">Mumbai Coastal Road</div>
          </div>
        </div>
      </div>
      <div className="nav-section">
        <div className="nav-label">Navigation</div>
        {NAV_ITEMS.map(item => (
          <div key={item.id} className={`nav-item ${active===item.id?"active":""}`} onClick={()=>setActive(item.id)}>
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </div>
        ))}
      </div>
      <div style={{padding:"12px 12px 0"}}>
        <div className="nav-label">System</div>
        <div className="nav-item" onClick={onLogout}><span className="nav-icon">🚪</span>Sign Out</div>
      </div>
      <div className="sidebar-footer">
        <div className="user-chip">
          <div className="avatar">{user.avatar}</div>
          <div className="user-info">
            <div className="user-name">{user.name}</div>
            <div className="user-pts">⭐ {user.points} pts</div>
          </div>
        </div>
      </div>
    </nav>
  );
}

// ─── DASHBOARD PAGE ────────────────────────────────────────────────────────────
function DashboardPage({ user, setActive, joinedEvents }) {
  const barData = [
    { lbl:"Mon", v:60 }, { lbl:"Tue", v:85 }, { lbl:"Wed", v:40 },
    { lbl:"Thu", v:90 }, { lbl:"Fri", v:70 }, { lbl:"Sat", v:55 }, { lbl:"Sun", v:45 },
  ];
  const maxV = Math.max(...barData.map(d=>d.v));

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Good Morning, {user.name.split(" ")[0]} 👋</div>
          <div className="page-subtitle" style={{display:"flex",alignItems:"center",gap:8}}>
            <span className="live-dot" /> Live environmental data — Mumbai Coastal Zone
          </div>
        </div>
        <button className="btn btn-outline btn-sm" onClick={()=>setActive("scanner")}>
          ♻️ Scan Waste
        </button>
      </div>

      {/* ENV GRID */}
      <div className="env-grid">
        <div className="env-tile">
          <div className="env-val" style={{color:"#f59e0b"}}>{ENV_DATA.airQuality.aqi}</div>
          <div className="env-key">AQI — Air Quality</div>
          <div style={{marginTop:6}}><span className="badge badge-amber">{ENV_DATA.airQuality.label}</span></div>
        </div>
        <div className="env-tile">
          <div className="env-val" style={{color:"#3b82f6"}}>{ENV_DATA.waterQuality.score}</div>
          <div className="env-key">Water Quality Index</div>
          <div style={{marginTop:6}}><span className="badge badge-cyan">{ENV_DATA.waterQuality.label}</span></div>
        </div>
        <div className="env-tile">
          <div className="env-val" style={{color:"#00d4ff"}}>{ENV_DATA.temperature}</div>
          <div className="env-key">Temperature</div>
          <div style={{marginTop:6,fontSize:11,color:"var(--text-muted)"}}>Humidity {ENV_DATA.humidity}</div>
        </div>
        <div className="env-tile">
          <div className="env-val" style={{color:"#00b89c"}}>{ENV_DATA.waveHeight}</div>
          <div className="env-key">Wave Height</div>
          <div style={{marginTop:6}}><span className="badge badge-cyan">{ENV_DATA.tideStatus}</span></div>
        </div>
      </div>

      <div className="grid-2" style={{marginBottom:16}}>
        {/* Environmental Detail */}
        <div className="card card-glow">
          <div className="card-title">Coastal Conditions</div>
          {[
            { label:"Wind Speed", val:`${ENV_DATA.windSpeed}`, pct:42, color:"#00d4ff" },
            { label:"UV Index", val:ENV_DATA.uvIndex, pct:90, color:"#f59e0b" },
            { label:"Visibility", val:ENV_DATA.visibility, pct:62, color:"#00b89c" },
            { label:"Plastic Alert", val:ENV_DATA.plasticAlert, pct:50, color:"#f59e0b" },
          ].map(item => (
            <div className="gauge-row" key={item.label}>
              <div className="gauge-label">{item.label}</div>
              <div className="gauge-bar"><div className="gauge-fill" style={{width:`${item.pct}%`,background:item.color}}/></div>
              <div className="gauge-val" style={{color:item.color}}>{item.val}</div>
            </div>
          ))}
        </div>

        {/* Weekly Activity */}
        <div className="card">
          <div className="card-title">Weekly Community Activity</div>
          <div className="bar-chart">
            {barData.map(d=>(
              <div className="bar-col" key={d.lbl}>
                <div className="bar" style={{height:`${(d.v/maxV)*84}px`,background:"linear-gradient(to top, #00d4ff, #00b89c)"}} />
                <div className="bar-lbl">{d.lbl}</div>
              </div>
            ))}
          </div>
          <div style={{fontSize:12,color:"var(--text-muted)",marginTop:8}}>Scans + event participation across Mumbai</div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid-4" style={{marginBottom:16}}>
        <div className="stat-card">
          <div className="stat-icon">♻️</div>
          <div className="stat-value">{user.scans}</div>
          <div className="stat-label">Waste Scans</div>
          <div className="stat-change change-up">↑ 12% this week</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-value">{user.events}</div>
          <div className="stat-label">Events Joined</div>
          <div className="stat-change change-up">↑ 2 this month</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⭐</div>
          <div className="stat-value">{user.points}</div>
          <div className="stat-label">Impact Points</div>
          <div className="stat-change change-up">Top 15%</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏅</div>
          <div className="stat-value">{user.badges.length}</div>
          <div className="stat-label">Badges Earned</div>
          <div style={{marginTop:6}}>{user.badges.map((b,i)=><span key={i} style={{fontSize:16}}>{b}</span>)}</div>
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="card">
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
          <div className="card-title" style={{marginBottom:0}}>Upcoming Events Near You</div>
          <button className="btn btn-outline btn-sm" onClick={()=>setActive("events")}>View All</button>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {EVENTS.slice(0,3).map(ev => {
            const d = new Date(ev.date);
            const mon = d.toLocaleString("default",{month:"short"}).toUpperCase();
            const day = d.getDate();
            return (
              <div key={ev.id} style={{display:"flex",alignItems:"center",gap:14,padding:"10px 0",borderBottom:"1px solid var(--border)"}}>
                <div className="event-date-box">
                  <div className="event-month">{mon}</div>
                  <div className="event-day">{day}</div>
                </div>
                <div style={{flex:1}}>
                  <div style={{fontWeight:700,fontSize:13,color:"var(--text-primary)"}}>{ev.title}</div>
                  <div style={{fontSize:11,color:"var(--text-secondary)"}}>{ev.location}</div>
                </div>
                <span className="badge badge-cyan">{ev.joined} joined</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── WASTE SCANNER PAGE ─────────────────────────────────────────────────────────
function ScannerPage({ user, setUser, addToast }) {
  const [imgSrc, setImgSrc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [drag, setDrag] = useState(false);
  const fileRef = useRef();

  const DEMO_SCANS = [
    { label:"Plastic Bottle", key:"plastic", emoji:"🍶" },
    { label:"Glass Jar", key:"glass", emoji:"🫙" },
    { label:"Aluminium Can", key:"metal", emoji:"🥫" },
    { label:"Paper / Cardboard", key:"paper", emoji:"📦" },
    { label:"Food Scraps", key:"food", emoji:"🥦" },
    { label:"Old Phone / Electronics", key:"ewaste", emoji:"📱" },
  ];

  const handleFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => { setImgSrc(e.target.result); setResult(null); };
    reader.readAsDataURL(file);
  };

  const classifyWithAI = async () => {
    if (!imgSrc) return;
    setLoading(true); setResult(null);
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: [
              { type: "image", source: { type: "base64", media_type: "image/jpeg", data: imgSrc.split(",")[1] || imgSrc.replace(/^data:image\/\w+;base64,/, "") } },
              { type: "text", text: `Analyze this waste/trash image and classify it. Respond ONLY with a JSON object (no markdown, no backticks):
{
  "category": "short category name",
  "recyclable": true or false,
  "wasteType": "plastic|glass|metal|paper|food|ewaste|hazardous|general",
  "confidence": "High|Medium|Low",
  "disposal": ["tip1", "tip2", "tip3"],
  "eco_fact": "one interesting environmental fact about this waste type"
}` }
            ]
          }]
        })
      });
      const data = await response.json();
      const text = data.content?.map(b => b.text || "").join("") || "";
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      const dbData = WASTE_DB[parsed.wasteType] || WASTE_DB.general;
      setResult({ ...parsed, color: dbData.color, dispTips: parsed.disposal?.length ? parsed.disposal : dbData.disposal, tip: parsed.eco_fact || dbData.tips });
      setUser(u => ({...u, scans: u.scans+1, points: u.points+20}));
      addToast("success", "+20 points! Waste classified successfully.");
    } catch (e) {
      addToast("error", "AI analysis failed. Try a demo scan below.");
    }
    setLoading(false);
  };

  const demoScan = (key) => {
    const db = WASTE_DB[key];
    setResult({ category: db.category, recyclable: db.recyclable, wasteType: key, confidence: "High", color: db.color, dispTips: db.disposal, tip: db.tips });
    setUser(u => ({...u, scans: u.scans+1, points: u.points+20}));
    addToast("success", "+20 points! Waste classified successfully.");
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">AI Waste Scanner ♻️</div>
          <div className="page-subtitle">Upload or capture waste images for instant AI classification</div>
        </div>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          <span className="badge badge-green">+20 pts per scan</span>
        </div>
      </div>

      <div className="grid-2">
        <div>
          <div className="card" style={{marginBottom:16}}>
            <div className="card-title">Upload Waste Image</div>
            <div
              className={`upload-zone ${drag?"drag":""}`}
              onDragOver={e=>{e.preventDefault();setDrag(true);}}
              onDragLeave={()=>setDrag(false)}
              onDrop={e=>{e.preventDefault();setDrag(false);handleFile(e.dataTransfer.files[0]);}}
            >
              {imgSrc
                ? <img src={imgSrc} alt="uploaded waste" className="preview-img" />
                : <>
                    <div className="upload-icon">📸</div>
                    <div className="upload-text">Drag & drop or click to upload</div>
                    <div className="upload-hint">JPG, PNG supported — max 10MB</div>
                  </>
              }
              <input className="upload-input" ref={fileRef} type="file" accept="image/*" onChange={e=>handleFile(e.target.files[0])} />
            </div>
            <div style={{display:"flex",gap:8,marginTop:12}}>
              <button className="btn btn-outline btn-sm" onClick={()=>fileRef.current.click()}>📁 Browse File</button>
              <button className="btn btn-primary" style={{flex:1}} onClick={classifyWithAI} disabled={!imgSrc||loading}>
                {loading ? <>🔄 Analyzing<span className="loading-dots"/></> : "🤖 Classify with AI"}
              </button>
              {imgSrc && <button className="btn btn-outline btn-sm" onClick={()=>{setImgSrc(null);setResult(null);}}>✕</button>}
            </div>
          </div>

          <div className="card">
            <div className="card-title">Quick Demo Scans</div>
            <div className="grid-2" style={{gap:8}}>
              {DEMO_SCANS.map(s => (
                <button key={s.key} className="btn btn-outline btn-sm" style={{justifyContent:"flex-start",gap:8}} onClick={()=>demoScan(s.key)}>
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
                <div className="result-category" style={{color:result.color}}>{result.category}</div>
                <div className="result-recyclable">
                  {result.recyclable
                    ? <><span style={{fontSize:20}}>✅</span><span style={{color:"var(--accent-green)"}}>RECYCLABLE</span></>
                    : <><span style={{fontSize:20}}>🚫</span><span style={{color:"var(--accent-red)"}}>NON-RECYCLABLE</span></>
                  }
                  <span className="badge badge-cyan" style={{marginLeft:"auto"}}>Confidence: {result.confidence || "High"}</span>
                </div>
                <div style={{fontSize:13,fontWeight:700,color:"var(--text-secondary)",marginBottom:10}}>Disposal Instructions:</div>
                <ul className="disposal-list">
                  {result.dispTips.map((t,i) => <li key={i} className="disposal-item">{t}</li>)}
                </ul>
                <div className="tip-box">💡 {result.tip}</div>
              </div>
              <div style={{display:"flex",gap:8,marginTop:14}}>
                <button className="btn btn-outline btn-sm" onClick={()=>setResult(null)}>🔄 Scan Another</button>
                <div style={{flex:1}}/>
                <span className="badge badge-green">+20 pts earned!</span>
              </div>
            </div>
          ) : (
            <div className="card" style={{textAlign:"center",padding:"60px 20px"}}>
              <div style={{fontSize:56,marginBottom:16}}>🔍</div>
              <div style={{fontFamily:"var(--font-display)",fontSize:16,fontWeight:700,color:"var(--text-primary)",marginBottom:8}}>No Scan Yet</div>
              <div style={{fontSize:13,color:"var(--text-secondary)"}}>Upload an image or use a demo scan to see AI-powered waste classification and disposal recommendations.</div>
            </div>
          )}

          <div className="card" style={{marginTop:16}}>
            <div className="card-title">Your Scan Stats</div>
            <div style={{display:"flex",justifyContent:"space-around",textAlign:"center",padding:"8px 0"}}>
              <div><div className="stat-value">{user.scans}</div><div className="stat-label">Total Scans</div></div>
              <div style={{width:1,background:"var(--border)"}}/>
              <div><div className="stat-value" style={{color:"var(--accent-green)"}}>{user.scans * 20}</div><div className="stat-label">Points Earned</div></div>
              <div style={{width:1,background:"var(--border)"}}/>
              <div><div className="stat-value" style={{color:"var(--accent-teal)"}}>{Math.round(user.scans*0.73)}</div><div className="stat-label">Recyclable</div></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── RECYCLING LOCATOR ─────────────────────────────────────────────────────────
function LocatorPage({ addToast }) {
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("All");
  const filters = ["All","Plastic","Glass","E-Waste","Metal","Paper"];
  const filtered = filter === "All" ? RECYCLING_CENTERS : RECYCLING_CENTERS.filter(c => c.types.includes(filter));

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Recycling Locator 📍</div>
          <div className="page-subtitle">Find nearest recycling facilities — Mumbai Coastal Area</div>
        </div>
        <button className="btn btn-outline btn-sm" onClick={()=>addToast("success","Location detected: Worli, Mumbai")}>📡 Detect My Location</button>
      </div>

      <div style={{display:"flex",gap:6,marginBottom:16,flexWrap:"wrap"}}>
        {filters.map(f => (
          <button key={f} className={`btn btn-sm ${filter===f?"btn-primary":"btn-outline"}`} onClick={()=>setFilter(f)}>{f}</button>
        ))}
      </div>

      <div className="grid-2">
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {filtered.map(c => (
            <div key={c.id} className={`center-card ${selected?.id===c.id?"selected":""}`} onClick={()=>setSelected(c)}>
              <div className="center-pin">♻️</div>
              <div style={{flex:1}}>
                <div className="center-name">{c.name}</div>
                <div className="center-addr">📌 {c.address}</div>
                <div className="center-chips">
                  {c.types.map(t=><span key={t} className="chip">{t}</span>)}
                </div>
                <div style={{display:"flex",gap:12,fontSize:11,color:"var(--text-muted)"}}>
                  <span>⭐ {c.rating}</span>
                  <span>🕐 {c.hours}</span>
                </div>
              </div>
              <div className="center-dist">{c.distance}</div>
            </div>
          ))}
        </div>

        <div>
          <div className="map-box" style={{height:360,marginBottom:16,position:"relative"}}>
            <div className="map-grid"/>
            {/* SVG Map with pins */}
            <svg width="100%" height="100%" viewBox="0 0 400 300" style={{position:"absolute",inset:0}}>
              {/* Grid lines */}
              {[50,100,150,200,250].map(y=><line key={y} x1="0" y1={y} x2="400" y2={y} stroke="rgba(0,212,255,0.08)" strokeWidth="1"/>)}
              {[80,160,240,320].map(x=><line key={x} x1={x} y1="0" x2={x} y2="300" stroke="rgba(0,212,255,0.08)" strokeWidth="1"/>)}
              {/* "Coastline" */}
              <path d="M0,220 C80,200 150,230 200,210 C250,190 300,220 400,200" stroke="rgba(0,212,255,0.3)" strokeWidth="2" fill="none" strokeDasharray="6,4"/>
              <path d="M0,220 C80,200 150,230 200,210 C250,190 300,220 400,200 L400,300 L0,300 Z" fill="rgba(0,100,180,0.08)"/>
              {/* Road */}
              <path d="M20,180 C100,160 200,180 380,160" stroke="rgba(245,166,35,0.3)" strokeWidth="3" fill="none"/>
              <text x="200" y="145" fill="rgba(245,166,35,0.5)" fontSize="9" textAnchor="middle" fontFamily="DM Sans">Mumbai Coastal Road</text>
              {/* Pins */}
              {[
                {x:85, y:140, active:selected?.id==="r2", label:"Worli", id:"r2"},
                {x:180, y:110, active:selected?.id==="r1", label:"Dharavi", id:"r1"},
                {x:260, y:95, active:selected?.id==="r3", label:"BKC", id:"r3"},
                {x:320, y:130, active:selected?.id==="r4", label:"Chembur", id:"r4"},
                {x:55, y:160, active:selected?.id==="r5", label:"L.Parel", id:"r5"},
              ].map(p=>(
                <g key={p.id} style={{cursor:"pointer"}} onClick={()=>setSelected(RECYCLING_CENTERS.find(c=>c.id===p.id))}>
                  <circle cx={p.x} cy={p.y} r={p.active?10:7} fill={p.active?"#00d4ff":"rgba(0,212,255,0.4)"} stroke={p.active?"#00d4ff":"rgba(0,212,255,0.6)"} strokeWidth="2"/>
                  {p.active && <circle cx={p.x} cy={p.y} r={16} fill="none" stroke="rgba(0,212,255,0.3)" strokeWidth="2"/>}
                  <text x={p.x} y={p.y+22} fill="rgba(232,244,253,0.7)" fontSize="9" textAnchor="middle" fontFamily="DM Sans">{p.label}</text>
                </g>
              ))}
              {/* User location */}
              <circle cx={100} cy={170} r={6} fill="#39d353" stroke="#39d353" strokeWidth="2" opacity="0.9"/>
              <circle cx={100} cy={170} r={12} fill="none" stroke="rgba(57,211,83,0.4)" strokeWidth="2"/>
              <text x={100} y={192} fill="rgba(57,211,83,0.8)" fontSize="9" textAnchor="middle" fontFamily="DM Sans">You</text>
            </svg>
            <div style={{position:"absolute",bottom:10,right:10,display:"flex",gap:8,fontSize:11}}>
              <span style={{display:"flex",alignItems:"center",gap:4}}><span style={{width:8,height:8,borderRadius:"50%",background:"#00d4ff",display:"inline-block"}}/> Facility</span>
              <span style={{display:"flex",alignItems:"center",gap:4}}><span style={{width:8,height:8,borderRadius:"50%",background:"#39d353",display:"inline-block"}}/> You</span>
            </div>
          </div>

          {selected ? (
            <div className="card card-glow">
              <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:12}}>
                <div>
                  <div style={{fontFamily:"var(--font-display)",fontSize:17,fontWeight:800,color:"var(--text-primary)",marginBottom:4}}>{selected.name}</div>
                  <div style={{fontSize:12,color:"var(--text-secondary)"}}>{selected.address}</div>
                </div>
                <span className="badge badge-cyan">{selected.distance}</span>
              </div>
              <div style={{display:"flex",gap:8,marginBottom:12,flexWrap:"wrap"}}>
                {selected.types.map(t=><span key={t} className="badge badge-green">{t}</span>)}
              </div>
              <div style={{display:"flex",gap:16,fontSize:12,color:"var(--text-secondary)",marginBottom:16}}>
                <span>⭐ {selected.rating} rating</span>
                <span>🕐 {selected.hours}</span>
              </div>
              <div style={{display:"flex",gap:8}}>
                <button className="btn btn-primary btn-sm" style={{flex:1}} onClick={()=>addToast("success",`Opening directions to ${selected.name}`)}>🧭 Get Directions</button>
                <button className="btn btn-outline btn-sm" onClick={()=>addToast("success","Details saved to your profile")}>🔖 Save</button>
              </div>
            </div>
          ) : (
            <div className="card" style={{textAlign:"center",padding:"24px"}}>
              <div style={{fontSize:32,marginBottom:8}}>👆</div>
              <div style={{fontSize:13,color:"var(--text-secondary)"}}>Click a facility or map pin to see details</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── EVENTS PAGE ───────────────────────────────────────────────────────────────
function EventsPage({ user, setUser, joinedEvents, setJoinedEvents, addToast }) {
  const [filter, setFilter] = useState("all");
  const [modal, setModal] = useState(null);
  const [createMode, setCreateMode] = useState(false);
  const [form, setForm] = useState({ title:"", date:"", time:"", location:"", desc:"" });

  const CATS = ["all","cleanup","survey","workshop","recycling"];
  const filtered = filter === "all" ? EVENTS : EVENTS.filter(e => e.category === filter);
  const CAT_COLORS = { cleanup:"cyan", survey:"purple", workshop:"amber", recycling:"green" };

  const join = (ev) => {
    if (joinedEvents.includes(ev.id)) { addToast("error","Already joined this event."); return; }
    setJoinedEvents(p=>[...p,ev.id]);
    setUser(u=>({...u, events:u.events+1, points:u.points+50}));
    addToast("success",`+50 pts! Registered for "${ev.title}"`);
    setModal(null);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Community Events 📅</div>
          <div className="page-subtitle">Clean-up drives, surveys and sustainability workshops</div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={()=>setCreateMode(true)}>+ Create Event</button>
      </div>

      <div style={{display:"flex",gap:6,marginBottom:16,flexWrap:"wrap"}}>
        {CATS.map(c=>(
          <button key={c} className={`btn btn-sm ${filter===c?"btn-primary":"btn-outline"}`} onClick={()=>setFilter(c)}>
            {c.charAt(0).toUpperCase()+c.slice(1)}
          </button>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))",gap:16}}>
        {filtered.map(ev=>{
          const d = new Date(ev.date);
          const mon = d.toLocaleString("default",{month:"short"}).toUpperCase();
          const day = d.getDate();
          const isJoined = joinedEvents.includes(ev.id);
          const pct = Math.round((ev.joined/ev.capacity)*100);
          return (
            <div key={ev.id} className="event-card">
              <div className="event-header">
                <div className="event-date-box">
                  <div className="event-month">{mon}</div>
                  <div className="event-day">{day}</div>
                </div>
                <div style={{flex:1}}>
                  <div className="event-title">{ev.title}</div>
                  <div className="event-org">by {ev.organizer}</div>
                </div>
              </div>
              <div className="event-meta">
                <span>🕐 {ev.time}</span>
                <span>📌 {ev.location.split(",")[0]}</span>
              </div>
              <div style={{fontSize:12,color:"var(--text-secondary)",marginBottom:12,lineHeight:1.6}}>{ev.desc}</div>
              <div style={{display:"flex",gap:6,marginBottom:8}}>
                <span className={`badge badge-${CAT_COLORS[ev.category]||"cyan"}`}>{ev.category}</span>
                {isJoined && <span className="badge badge-green">✓ Registered</span>}
              </div>
              <div style={{fontSize:11,color:"var(--text-muted)",marginBottom:4}}>{ev.joined} / {ev.capacity} participants</div>
              <div className="progress-bar"><div className="progress-fill" style={{width:`${pct}%`}}/></div>
              <div style={{display:"flex",gap:8,marginTop:12}}>
                <button className="btn btn-outline btn-sm" onClick={()=>setModal(ev)}>Details</button>
                <button className={`btn btn-sm ${isJoined?"btn-outline":"btn-primary"}`} style={{flex:1}} onClick={()=>join(ev)} disabled={isJoined}>
                  {isJoined ? "✓ Joined" : "Join Event  +50pts"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Event Detail Modal */}
      {modal && (
        <div className="modal-overlay" onClick={()=>setModal(null)}>
          <div className="modal-box" onClick={e=>e.stopPropagation()}>
            <div className="modal-title">{modal.title}</div>
            <div className="modal-sub">Organized by {modal.organizer}</div>
            <div style={{display:"flex",gap:16,fontSize:13,color:"var(--text-secondary)",marginBottom:16,flexWrap:"wrap"}}>
              <span>📅 {modal.date}</span><span>🕐 {modal.time}</span><span>📌 {modal.location}</span>
            </div>
            <div style={{fontSize:14,color:"var(--text-primary)",lineHeight:1.7,marginBottom:20}}>{modal.desc}</div>
            <div style={{background:"var(--bg-card2)",borderRadius:8,padding:12,marginBottom:20}}>
              <div style={{fontSize:12,color:"var(--text-secondary)",marginBottom:6}}>Capacity: {modal.joined} / {modal.capacity}</div>
              <div className="progress-bar" style={{height:8}}><div className="progress-fill" style={{width:`${Math.round((modal.joined/modal.capacity)*100)}%`}}/></div>
            </div>
            <div style={{display:"flex",gap:10}}>
              <button className="btn btn-outline" onClick={()=>setModal(null)}>Close</button>
              <button className="btn btn-primary" style={{flex:1}} onClick={()=>join(modal)} disabled={joinedEvents.includes(modal.id)}>
                {joinedEvents.includes(modal.id) ? "✓ Already Registered" : "🎯 Join — Earn 50 Points"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Event Modal */}
      {createMode && (
        <div className="modal-overlay" onClick={()=>setCreateMode(false)}>
          <div className="modal-box" onClick={e=>e.stopPropagation()}>
            <div className="modal-title">Create New Event</div>
            <div className="modal-sub">Organize a clean-up drive or sustainability workshop</div>
            <div className="form-group"><label className="label">Event Title</label><input className="input" placeholder="E.g. Marine Drive Clean-Up Drive" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></div>
            <div className="grid-2">
              <div className="form-group"><label className="label">Date</label><input className="input" type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></div>
              <div className="form-group"><label className="label">Time</label><input className="input" type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})}/></div>
            </div>
            <div className="form-group"><label className="label">Location</label><input className="input" placeholder="E.g. Marine Drive, Mumbai" value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/></div>
            <div className="form-group"><label className="label">Description</label><textarea className="input" rows={3} placeholder="Describe your event…" value={form.desc} onChange={e=>setForm({...form,desc:e.target.value})} style={{resize:"vertical"}}/></div>
            <div style={{display:"flex",gap:10}}>
              <button className="btn btn-outline" onClick={()=>setCreateMode(false)}>Cancel</button>
              <button className="btn btn-primary" style={{flex:1}} onClick={()=>{addToast("success","Event submitted for review!");setCreateMode(false);setForm({title:"",date:"",time:"",location:"",desc:""});}}>
                🚀 Submit Event
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── IMPACT TRACKER ────────────────────────────────────────────────────────────
function ImpactPage({ user }) {
  const activities = [
    { icon:"♻️", bg:"rgba(0,212,255,0.1)", title:"Plastic bottle classified", time:"Today, 11:32 AM", pts:20 },
    { icon:"📅", bg:"rgba(57,211,83,0.1)", title:"Joined Worli Sea Face Clean-Up", time:"Yesterday, 9:00 AM", pts:50 },
    { icon:"♻️", bg:"rgba(0,212,255,0.1)", title:"E-waste scan completed", time:"2 days ago", pts:20 },
    { icon:"🔖", bg:"rgba(124,90,240,0.1)", title:"Saved BKC Green Point", time:"3 days ago", pts:5 },
    { icon:"📅", bg:"rgba(57,211,83,0.1)", title:"Joined Marine Life Workshop", time:"1 week ago", pts:50 },
    { icon:"♻️", bg:"rgba(0,212,255,0.1)", title:"Glass jar classified", time:"1 week ago", pts:20 },
  ];

  const scanPts = user.scans * 20;
  const eventPts = user.events * 50;
  const bonusPts = user.points - scanPts - eventPts;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">My Impact 📊</div>
          <div className="page-subtitle">Track your environmental contributions and sustainability journey</div>
        </div>
      </div>

      {/* Big Stats */}
      <div className="grid-4" style={{marginBottom:20}}>
        <div className="stat-card">
          <div className="stat-icon">⭐</div>
          <div className="stat-value" style={{color:"var(--accent-cyan)"}}>{user.points}</div>
          <div className="stat-label">Total Points</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">♻️</div>
          <div className="stat-value">{user.scans}</div>
          <div className="stat-label">Waste Scanned</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-value">{user.events}</div>
          <div className="stat-label">Events Joined</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏅</div>
          <div className="stat-value">{user.badges.length}</div>
          <div className="stat-label">Badges Earned</div>
        </div>
      </div>

      <div className="grid-2" style={{marginBottom:20}}>
        {/* Points Breakdown */}
        <div className="card">
          <div className="card-title">Points Breakdown</div>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            {[
              { label:"Waste Scans", pts:scanPts, pct:Math.min(100,(scanPts/user.points)*100)||0, color:"var(--accent-cyan)" },
              { label:"Events Attended", pts:eventPts, pct:Math.min(100,(eventPts/user.points)*100)||0, color:"var(--accent-green)" },
              { label:"Bonus & Others", pts:Math.max(0,bonusPts), pct:Math.min(100,(Math.max(0,bonusPts)/user.points)*100)||0, color:"var(--accent-purple)" },
            ].map(item=>(
              <div key={item.label}>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:5}}>
                  <span style={{color:"var(--text-secondary)"}}>{item.label}</span>
                  <span style={{color:item.color,fontWeight:700}}>{item.pts} pts</span>
                </div>
                <div className="gauge-bar" style={{height:8}}><div className="gauge-fill" style={{width:`${item.pct}%`,background:item.color}}/></div>
              </div>
            ))}
          </div>
        </div>

        {/* Badges */}
        <div className="card">
          <div className="card-title">Badges & Achievements</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}}>
            {[
              { badge:"🌊", name:"Wave Watcher", desc:"First 5 scans", earned: user.scans >= 5 },
              { badge:"♻️", name:"Recycler Pro", desc:"20+ scans", earned: user.scans >= 20 },
              { badge:"🌱", name:"Green Guardian", desc:"5 events", earned: user.events >= 5 },
              { badge:"🏆", name:"Champion", desc:"1000+ pts", earned: user.points >= 1000 },
              { badge:"🤝", name:"Community Hero", desc:"10 events", earned: user.events >= 10 },
              { badge:"⭐", name:"Eco Legend", desc:"2000+ pts", earned: user.points >= 2000 },
            ].map(b => (
              <div key={b.name} style={{textAlign:"center",padding:"14px 8px",background:b.earned?"rgba(0,212,255,0.06)":"var(--bg-panel)",border:`1px solid ${b.earned?"rgba(0,212,255,0.2)":"var(--border)"}`,borderRadius:10,opacity:b.earned?1:0.45}}>
                <div style={{fontSize:28,marginBottom:6}}>{b.badge}</div>
                <div style={{fontSize:11,fontWeight:700,color:"var(--text-primary)"}}>{b.name}</div>
                <div style={{fontSize:10,color:"var(--text-muted)",marginTop:2}}>{b.desc}</div>
                {b.earned && <div style={{fontSize:10,color:"var(--accent-green)",marginTop:4}}>✓ Earned</div>}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity Feed */}
      <div className="card">
        <div className="card-title">Recent Activity</div>
        {activities.map((a,i)=>(
          <div key={i} className="activity-item">
            <div className="activity-icon" style={{background:a.bg}}>{a.icon}</div>
            <div>
              <div className="activity-title">{a.title}</div>
              <div className="activity-time">{a.time}</div>
            </div>
            <div className="activity-pts">+{a.pts} pts</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── LEADERBOARD PAGE ──────────────────────────────────────────────────────────
function LeaderboardPage({ user }) {
  const board = [...LEADERBOARD];
  const userRank = board.findIndex(u => u.name === user.name);
  const enriched = [...board];
  if (userRank === -1) {
    enriched.push({ rank: enriched.length+1, name: user.name, points: user.points, avatar: user.avatar, badges: user.badges.length });
  } else {
    enriched[userRank] = { ...enriched[userRank], points: user.points };
  }
  enriched.sort((a,b)=>b.points-a.points).forEach((u,i)=>u.rank=i+1);

  const rankColor = (r) => r===1?"var(--accent-amber)":r===2?"#94a3b8":r===3?"#d97706":"var(--text-secondary)";
  const rankClass = (r) => r===1?"rank-gold":r===2?"rank-silver":r===3?"rank-bronze":"";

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
      <div style={{display:"flex",justifyContent:"center",gap:16,marginBottom:24,alignItems:"flex-end"}}>
        {[enriched[1], enriched[0], enriched[2]].map((u, idx) => {
          const heights = [120, 150, 100];
          const isMe = u.name === user.name;
          return (
            <div key={u.name} style={{textAlign:"center",width:120}}>
              <div className="avatar avatar-lg" style={{margin:"0 auto 8px",background:idx===1?"linear-gradient(135deg,#f59e0b,#d97706)":idx===0?"linear-gradient(135deg,#94a3b8,#64748b)":"linear-gradient(135deg,#d97706,#92400e)",boxShadow:isMe?"0 0 20px rgba(0,212,255,0.4)":"none"}}>
                {u.avatar}
              </div>
              <div style={{fontSize:13,fontWeight:700,color:isMe?"var(--accent-cyan)":"var(--text-primary)",marginBottom:4}}>{u.name.split(" ")[0]}</div>
              <div style={{fontFamily:"var(--font-display)",fontSize:18,fontWeight:800,color:rankColor(u.rank),marginBottom:4}}>{u.points}</div>
              <div style={{background:rankColor(u.rank),height:heights[idx],borderRadius:"6px 6px 0 0",display:"flex",alignItems:"flex-start",justifyContent:"center",paddingTop:8,fontSize:20,opacity:0.8}}>
                {u.rank === 1 ? "🥇" : u.rank === 2 ? "🥈" : "🥉"}
              </div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="card-title">Full Rankings</div>
        {enriched.map(u => {
          const isMe = u.name === user.name;
          return (
            <div key={u.name} className="lb-row" style={isMe?{background:"rgba(0,212,255,0.04)",margin:"0 -20px",padding:"12px 20px",borderRadius:8}:{}}>
              <div className={`lb-rank ${rankClass(u.rank)}`}>{u.rank <= 3 ? ["🥇","🥈","🥉"][u.rank-1] : u.rank}</div>
              <div className="avatar" style={isMe?{background:"linear-gradient(135deg,#00d4ff,#7c5af0)"}:{}}>{u.avatar}</div>
              <div style={{flex:1}}>
                <div style={{fontSize:14,fontWeight:600,color:isMe?"var(--accent-cyan)":"var(--text-primary)"}}>{u.name}{isMe?" (You)":""}</div>
                <div style={{fontSize:11,color:"var(--text-muted)"}}>{u.badges} badge{u.badges!==1?"s":""}</div>
              </div>
              <div className="lb-points">{u.points}</div>
            </div>
          );
        })}
      </div>

      <div className="card" style={{marginTop:16}}>
        <div className="card-title">How to Earn Points</div>
        <div className="grid-3" style={{gap:12}}>
          {[
            { icon:"♻️", action:"Waste Scan", pts:20, color:"var(--accent-cyan)" },
            { icon:"📅", action:"Join Event", pts:50, color:"var(--accent-green)" },
            { icon:"📍", action:"Visit Center", pts:10, color:"var(--accent-teal)" },
            { icon:"🔖", action:"Save Location", pts:5, color:"var(--accent-purple)" },
            { icon:"✅", action:"Complete Event", pts:100, color:"var(--accent-amber)" },
            { icon:"🎯", action:"First Scan", pts:50, color:"var(--accent-red)" },
          ].map(item=>(
            <div key={item.action} style={{background:"var(--bg-card2)",border:"1px solid var(--border)",borderRadius:10,padding:14,textAlign:"center"}}>
              <div style={{fontSize:24,marginBottom:6}}>{item.icon}</div>
              <div style={{fontSize:12,fontWeight:600,color:"var(--text-primary)"}}>{item.action}</div>
              <div style={{fontSize:16,fontWeight:800,color:item.color,fontFamily:"var(--font-display)",marginTop:4}}>+{item.pts}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── APP ROOT ──────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [active, setActive] = useState("dashboard");
  const [toasts, setToasts] = useState([]);
  const [joinedEvents, setJoinedEvents] = useState([]);

  const addToast = useCallback((type, msg) => {
    const id = Date.now();
    setToasts(t => [...t, { id, type, msg }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  }, []);

  const handleLogout = () => { setUser(null); setActive("dashboard"); };

  if (!user) return (
    <>
      <style>{styles}</style>
      <AuthScreen onLogin={setUser} />
    </>
  );

  const PAGE_MAP = {
    dashboard: <DashboardPage user={user} setActive={setActive} joinedEvents={joinedEvents} />,
    scanner: <ScannerPage user={user} setUser={setUser} addToast={addToast} />,
    locator: <LocatorPage addToast={addToast} />,
    events: <EventsPage user={user} setUser={setUser} joinedEvents={joinedEvents} setJoinedEvents={setJoinedEvents} addToast={addToast} />,
    impact: <ImpactPage user={user} />,
    leaderboard: <LeaderboardPage user={user} />,
  };

  return (
    <>
      <style>{styles}</style>
      <ToastContainer toasts={toasts} />
      <div className="app-shell">
        <Sidebar user={user} active={active} setActive={setActive} onLogout={handleLogout} />
        <main className="main-content">{PAGE_MAP[active]}</main>
      </div>
    </>
  );
}
