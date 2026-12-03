# NX STORE
React (Vite) + Node.js (fonctions serverless Vercel dans /api) + MongoDB Atlas.

## Local
npm install -g vercel && npm install
cp .env.example .env   (remplir MONGODB_URI, ADMIN_KEY, VITE_WHATSAPP)
vercel dev             (front + API sur http://localhost:3000)

## Vercel > Settings > Environment Variables
MONGODB_URI, ADMIN_KEY, VITE_WHATSAPP (ex: 213555123456)

## Admin
/admin : saisir ADMIN_KEY, ajouter des produits (durées: "1 mois:1000, 3 mois:2500"), suivre les commandes.
