import { db, isAdmin } from './_lib/db.js';
import { Review } from './_lib/models.js';
export default async function handler(req, res) {
  try {
    await db();
    if (req.method === 'GET') {
      return res.json(await Review.find(isAdmin(req) ? {} : { approved: true }).sort({ createdAt: -1 }).limit(100));
    }
    if (req.method === 'POST') {
      const { name, rating, text } = req.body || {};
      if (!name || !text) return res.status(400).json({ error: 'Nom et avis requis' });
      await Review.create({ name: String(name).slice(0, 60), text: String(text).slice(0, 800), rating: Math.min(5, Math.max(1, Number(rating) || 5)) });
      return res.status(201).json({ ok: true });
    }
    if (!isAdmin(req)) return res.status(401).json({ error: 'Non autorisé' });
    if (req.method === 'PATCH') return res.json(await Review.findByIdAndUpdate(req.query.id, { approved: !!req.body.approved }, { new: true }));
    if (req.method === 'DELETE') { await Review.findByIdAndDelete(req.query.id); return res.json({ ok: true }); }
    res.status(405).json({ error: 'Méthode non permise' });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
