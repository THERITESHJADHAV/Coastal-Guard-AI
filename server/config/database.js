import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '..', '..', 'coastalguard.json');

const defaultData = {
  users: [],
  scans: [],
  events: [],
  event_participants: [],
  recycling_centers: [],
  activities: []
};

if (!fs.existsSync(dbPath)) {
  fs.writeFileSync(dbPath, JSON.stringify(defaultData, null, 2));
}

const db = {
  data: JSON.parse(fs.readFileSync(dbPath, 'utf8')),
  write: function() {
    fs.writeFileSync(dbPath, JSON.stringify(this.data, null, 2));
  }
};

export default db;
