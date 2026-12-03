import 'dotenv/config';
import mongoose from 'mongoose';
import { Product, Review } from './api/_lib/models.js';

// ⚠️ Exemples : remplacez noms, descriptions et prix (en DA) par vos vraies offres.
const PRODUCTS = [
  { name: 'Streaming Vidéo Premium', description: 'Accès premium à une plateforme de films et séries.', durations: [{ label: '1 mois', price: 900 }, { label: '3 mois', price: 2500 }, { label: '12 mois', price: 9000 }] },
  { name: 'Streaming Musique', description: 'Musique sans publicité, écoute hors ligne.', durations: [{ label: '1 mois', price: 600 }, { label: '6 mois', price: 3200 }] },
  { name: 'VPN Premium', description: 'Navigation privée et sécurisée sur plusieurs appareils.', durations: [{ label: '1 mois', price: 700 }, { label: '12 mois', price: 6500 }] },
  { name: 'Carte Cadeau Jeux', description: 'Cartes numériques pour vos jeux et plateformes.', durations: [{ label: '10 $', price: 2800 }, { label: '25 $', price: 6800 }, { label: '50 $', price: 13500 }] },
  { name: 'Assistant IA Pro', description: 'Abonnement à un assistant IA pour le travail et les études.', durations: [{ label: '1 mois', price: 3500 }, { label: '3 mois', price: 9800 }] },
  { name: 'Design & Montage', description: 'Outils de design graphique et de montage vidéo.', durations: [{ label: '1 mois', price: 1500 }, { label: '12 mois', price: 14000 }] }
];
// Exemples d'avis (à remplacer par de vrais avis de clients)
const REVIEWS = [
  { name: 'Client exemple 1', rating: 5, text: 'Service rapide et équipe réactive.', approved: true },
  { name: 'Client exemple 2', rating: 5, text: 'Très satisfait, je recommande.', approved: true }
];

async function run() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI manquant dans .env');
  await mongoose.connect(process.env.MONGODB_URI);
  if (process.argv.includes('--reset')) {
    await Product.deleteMany({}); await Review.deleteMany({});
    console.log('🗑️  Produits et avis supprimés');
  }
  for (const p of PRODUCTS) {
    await Product.updateOne({ name: p.name }, { $set: { ...p, active: true } }, { upsert: true });
    console.log(`✅ ${p.name}`);
  }
  for (const r of REVIEWS) await Review.updateOne({ name: r.name }, { $set: r }, { upsert: true });
  console.log(`\nTerminé : ${await Product.countDocuments()} produit(s), ${await Review.countDocuments()} avis.`);
  await mongoose.disconnect();
}
run().catch((e) => { console.error('❌', e.message); process.exit(1); });
