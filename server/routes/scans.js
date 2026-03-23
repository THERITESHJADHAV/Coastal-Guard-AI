import express from 'express';
import db from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

const WASTE_DB = {
  plastic: { recyclable: true, category: 'Plastic', disposal: ['Rinse and dry before placing in blue recycling bin', 'Remove caps and labels if possible', 'Nearest drop-off: Worli Eco Station (1.1 km)'], tips: 'Plastic takes 400–1000 years to decompose. Recycling saves 70% of the energy used to produce new plastic.' },
  glass: { recyclable: true, category: 'Glass', disposal: ['Place in green glass recycling bin', 'Do not break — whole bottles preferred', 'Nearest drop-off: Worli Eco Station (1.1 km)'], tips: 'Glass is 100% recyclable and can be recycled endlessly without quality loss.' },
  metal: { recyclable: true, category: 'Metal / Aluminium', disposal: ['Crush aluminium cans to save space', 'Place in recycling bin or metal scrap dealer', 'Nearest drop-off: Dharavi Recycling Hub (2.3 km)'], tips: 'Recycling aluminium saves 95% of the energy needed to produce new aluminium from bauxite.' },
  paper: { recyclable: true, category: 'Paper / Cardboard', disposal: ['Keep dry — wet paper is not recyclable', 'Flatten cardboard boxes', 'Nearest drop-off: Chembur Waste Exchange (5.2 km)'], tips: 'One tonne of recycled paper saves 17 trees, 7,000 gallons of water, and 3 cubic yards of landfill space.' },
  food: { recyclable: false, category: 'Food Waste / Organic', disposal: ['Use a compost bin for food scraps', 'Mix with dry leaves/soil for home composting', 'Check MCGM green bin schedule in your area'], tips: 'Composting food waste reduces methane emissions from landfills — a major greenhouse gas contributor.' },
  ewaste: { recyclable: true, category: 'E-Waste / Electronics', disposal: ['NEVER put in regular bins — contains toxins', 'Nearest e-waste drop-off: BKC Green Point (3.7 km)', 'Many electronics brands offer free take-back programs'], tips: 'E-waste contains lead, mercury, and cadmium. Proper disposal prevents soil and water contamination.' },
  hazardous: { recyclable: false, category: 'Hazardous Waste', disposal: ['Store in original container, sealed tightly', 'Contact MCGM Hazardous Waste helpline: 1800-22-4700', 'Never pour chemicals down drains or in regular bins'], tips: 'Hazardous waste includes paints, batteries, solvents, and pesticides. Improper disposal is a criminal offence.' },
  general: { recyclable: false, category: 'General Waste', disposal: ['Place in black/grey general waste bin', 'Consider if any parts are separately recyclable', 'Reduce purchases to minimize general waste'], tips: 'General waste ends up in landfills. The best approach: Refuse → Reduce → Reuse → Recycle → Recover.' },
};

router.post('/classify', authenticateToken, async (req, res) => {
  try {
    const { image, wasteType } = req.body;
    let result;

    if (wasteType && WASTE_DB[wasteType]) {
      const dbData = WASTE_DB[wasteType];
      result = { category: dbData.category, wasteType, recyclable: dbData.recyclable, confidence: 'High', disposal: dbData.disposal, eco_fact: dbData.tips };
    } else if (image && process.env.GEMINI_API_KEY) {
      try {
        const { GoogleGenerativeAI } = await import('@google/generative-ai');
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
        const base64Data = image.includes(',') ? image.split(',')[1] : image;
        const aiResult = await model.generateContent([
          { inlineData: { mimeType: 'image/jpeg', data: base64Data } },
          { text: `Analyze this waste/trash image and classify it. Respond ONLY with JSON:\n{"category": "short name", "recyclable": true/false, "wasteType": "plastic|glass|metal|paper|food|ewaste|hazardous|general", "confidence": "High|Medium|Low", "disposal": ["tip1", "tip2"], "eco_fact": "fun fact"}` },
        ]);
        const text = aiResult.response.text();
        const clean = text.replace(/```json|```/g, '').trim();
        result = JSON.parse(clean);
      } catch (aiErr) {
        result = { category: 'General Waste', wasteType: 'general', recyclable: false, confidence: 'Low', disposal: WASTE_DB.general.disposal, eco_fact: WASTE_DB.general.tips };
      }
    } else {
      result = { category: 'General Waste', wasteType: 'general', recyclable: false, confidence: 'Medium', disposal: WASTE_DB.general.disposal, eco_fact: 'Set GEMINI_API_KEY in .env for AI classification.' };
    }

    const dbData = WASTE_DB[result.wasteType] || WASTE_DB.general;
    const scan = {
      id: db.data.scans.length ? Math.max(...db.data.scans.map(s => s.id)) + 1 : 1,
      user_id: req.user.id, category: result.category, waste_type: result.wasteType,
      recyclable: result.recyclable, confidence: result.confidence,
      disposal: JSON.stringify(result.disposal || dbData.disposal),
      eco_fact: result.eco_fact || dbData.tips, points_earned: 20,
      created_at: new Date().toISOString()
    };

    db.data.scans.push(scan);
    const user = db.data.users.find(u => u.id === req.user.id);
    if (user) user.points += 20;

    db.data.activities.push({ id: Date.now(), user_id: req.user.id, type: 'scan', title: `Classified: ${result.category}`, points: 20, created_at: new Date().toISOString() });
    db.write();

    const color = { plastic: '#3b82f6', glass: '#10b981', metal: '#6366f1', paper: '#f59e0b', food: '#84cc16', ewaste: '#ef4444', hazardous: '#dc2626', general: '#6b7280' };

    res.json({ ...result, color: color[result.wasteType] || '#6b7280', dispTips: result.disposal || dbData.disposal, tip: result.eco_fact || dbData.tips });
  } catch (err) {
    res.status(500).json({ error: 'Classification failed.' });
  }
});

router.get('/', authenticateToken, (req, res) => {
  const scans = db.data.scans.filter(s => s.user_id === req.user.id).sort((a,b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 50);
  res.json(scans.map(s => ({ ...s, recyclable: !!s.recyclable, disposal: JSON.parse(s.disposal || '[]') })));
});

export default router;
