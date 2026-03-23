import 'dotenv/config';
import bcrypt from 'bcryptjs';
import db from './config/database.js';

console.log('🌱 Seeding CoastalGuard AI JSON database...\n');

// Clear existing data
db.data = { users: [], scans: [], events: [], event_participants: [], recycling_centers: [], activities: [] };

// ─── SEED DEMO USERS ──────────────────────────────────────────────────────────
const users = [
  { name: 'Priya Sharma', email: 'priya@example.com', password: 'pass123', avatar: 'PS', points: 1240 },
  { name: 'Arjun Mehta', email: 'arjun@example.com', password: 'pass123', avatar: 'AM', points: 980 },
  { name: 'Sneha Kulkarni', email: 'sneha@example.com', password: 'pass123', avatar: 'SK', points: 860 },
  { name: 'Rahul Desai', email: 'rahul@example.com', password: 'pass123', avatar: 'RD', points: 740 },
  { name: 'Kavita Nair', email: 'kavita@example.com', password: 'pass123', avatar: 'KN', points: 620 },
  { name: 'Vikram Patil', email: 'vikram@example.com', password: 'pass123', avatar: 'VP', points: 510 }
];

for (let i = 0; i < users.length; i++) {
  const u = users[i];
  const hash = bcrypt.hashSync(u.password, 10);
  db.data.users.push({ id: i+1, name: u.name, email: u.email, password: hash, avatar: u.avatar, points: u.points, created_at: new Date().toISOString() });
}
console.log(`✅ ${users.length} demo users seeded`);

// ─── SEED DEMO SCANS & ACTIVITIES (for Priya) ─────────────────────────────────
const priya = db.data.users.find(u => u.email === 'priya@example.com');
if (priya) {
  const scans = [
    { cat: 'Plastic', type: 'plastic', rec: true, disp: ['Rinse and dry','Remove caps','Drop at Worli Eco Station'], fact: 'Plastic takes 400–1000 years to decompose.', time: '2026-03-23T11:32:00Z' },
    { cat: 'E-Waste / Electronics', type: 'ewaste', rec: true, disp: ['NEVER put in regular bins','Drop at BKC Green Point'], fact: 'E-waste contains lead and mercury.', time: '2026-03-21T14:15:00Z' },
    { cat: 'Glass', type: 'glass', rec: true, disp: ['Place in green bin','Do not break'], fact: 'Glass is 100% recyclable.', time: '2026-03-20T09:45:00Z' }
  ];
  
  for (let i=0; i < scans.length; i++) {
    const s = scans[i];
    db.data.scans.push({ id: i+1, user_id: priya.id, category: s.cat, waste_type: s.type, recyclable: s.rec, confidence: 'High', disposal: JSON.stringify(s.disp), eco_fact: s.fact, points_earned: 20, created_at: s.time });
    db.data.activities.push({ id: Date.now()+i, user_id: priya.id, type: 'scan', title: `Classified: ${s.cat}`, points: 20, created_at: s.time });
  }
}

// ─── SEED EVENTS ──────────────────────────────────────────────────────────────
const events = [
  { title: 'Worli Sea Face Clean-Up Drive', date: '2026-04-05', time: '07:00 AM', location: 'Worli Sea Face, Mumbai', organizer: 'Mumbai Coastal NGO', category: 'cleanup', capacity: 100, desc: 'Join us for a morning cleanup of Worli Sea Face. Gloves, bags and refreshments provided.' },
  { title: 'Bandra-Kurla Mangrove Walk', date: '2026-04-12', time: '06:30 AM', location: 'BKC Mangrove Belt', organizer: 'EcoMumbai', category: 'survey', capacity: 50, desc: 'Document mangrove health along the coastal road protected belt.' },
];

for (let i=0; i < events.length; i++) {
  const e = events[i];
  db.data.events.push({ id: i+1, ...e, created_by: 1, created_at: new Date().toISOString() });
}

// Add fake participants
for (const ev of db.data.events) {
  const numParticipants = Math.floor(Math.random() * 4) + 1;
  const shuffled = [...db.data.users].sort(() => Math.random() - 0.5);
  for (let i = 0; i < numParticipants; i++) {
    db.data.event_participants.push({ id: Date.now()+Math.random(), event_id: ev.id, user_id: shuffled[i].id, joined_at: new Date().toISOString() });
  }
}

// ─── SEED RECYCLING CENTERS ───────────────────────────────────────────────────
const centers = [
  { name: 'Dharavi Recycling Hub', distance: '2.3 km', address: '90 Feet Road, Dharavi', types: ['Plastic','Metal','E-Waste'], rating: 4.7, hours: 'Mon–Sat, 8AM–6PM', lat: 19.0461, lng: 72.8570 },
  { name: 'Worli Eco Station', distance: '1.1 km', address: 'Annie Besant Road, Worli', types: ['Glass','Paper','Plastic'], rating: 4.5, hours: 'Daily, 7AM–8PM', lat: 19.0176, lng: 72.8179 },
  { name: 'BKC Green Point', distance: '3.7 km', address: 'G Block, Bandra Kurla Complex', types: ['E-Waste','Batteries','Metal'], rating: 4.3, hours: 'Mon–Fri, 9AM–5PM', lat: 19.0659, lng: 72.8690 },
];

for (let i=0; i<centers.length; i++) {
  db.data.recycling_centers.push({ id: i+1, ...centers[i] });
}

db.write();

console.log('\n🎉 JSON Database seeded successfully into `coastalguard.json`!\n');
process.exit(0);
