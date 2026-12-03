import { db, isAdmin } from './_lib/db.js';
import { Product } from './_lib/models.js';
const pick = (b = {}) => ({
  name: b.name, description: b.description, image: b.image || '',
  durations: (b.durations || []).filter((d) => d.label && d.price >= 0),
  ...(typeof b.active === 'boolean' ? { active: b.active } : {})
});
export default async function handler(req, res) {
  try {
    await db();
    if (req.method === 'GET') {
      return res.json(await Product.find(isAdmin(req) ? {} : { active: true }).sort({ createdAt: -1 }));
    }
    if (!isAdmin(req)) return res.status(401).json({ error: 'Non autorisé' });
    if (req.method === 'POST') return res.status(201).json(await Product.create(pick(req.body)));
    if (req.method === 'PUT') return res.json(await Product.findByIdAndUpdate(req.query.id, pick(req.body), { new: true }));
    if (req.method === 'DELETE') { await Product.findByIdAndDelete(req.query.id); return res.json({ ok: true }); }
    res.status(405).json({ error: 'Méthode non permise' });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
