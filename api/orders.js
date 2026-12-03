import { db, isAdmin } from './_lib/db.js';
import { Order, Product } from './_lib/models.js';
export default async function handler(req, res) {
  try {
    await db();
    if (req.method === 'POST') {
      const { name, phone, email, note, productId, duration, payment } = req.body || {};
      if (!name || !phone || !productId) return res.status(400).json({ error: 'Champs requis manquants' });
      const p = await Product.findById(productId);
      const d = p?.durations.find((x) => x.label === duration);
      if (!p || !d) return res.status(400).json({ error: 'Produit invalide' });
      const o = await Order.create({
        name, phone, email, note, payment,
        productId, product: p.name, duration: d.label, price: d.price
      });
      return res.status(201).json({ id: o._id, product: o.product, duration: o.duration, price: o.price });
    }
    if (!isAdmin(req)) return res.status(401).json({ error: 'Non autorisé' });
    if (req.method === 'GET') return res.json(await Order.find().sort({ createdAt: -1 }).limit(200));
    if (req.method === 'PATCH') {
      const o = await Order.findByIdAndUpdate(req.query.id, { status: req.body.status }, { new: true });
      return res.json(o);
    }
    res.status(405).json({ error: 'Méthode non permise' });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
