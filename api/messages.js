import { db, isAdmin } from './_lib/db.js';
import { Message } from './_lib/models.js';
export default async function handler(req, res) {
  try {
    await db();
    if (req.method === 'POST') {
      const { name, email, phone, message } = req.body || {};
      if (!message || !(email || phone)) return res.status(400).json({ error: 'Message et email ou téléphone requis' });
      await Message.create({ name, email, phone, message: String(message).slice(0, 2000) });
      return res.status(201).json({ ok: true });
    }
    if (!isAdmin(req)) return res.status(401).json({ error: 'Non autorisé' });
    if (req.method === 'GET') return res.json(await Message.find().sort({ createdAt: -1 }).limit(200));
    if (req.method === 'PATCH') return res.json(await Message.findByIdAndUpdate(req.query.id, { read: !!req.body.read }, { new: true }));
    if (req.method === 'DELETE') { await Message.findByIdAndDelete(req.query.id); return res.json({ ok: true }); }
    res.status(405).json({ error: 'Méthode non permise' });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
