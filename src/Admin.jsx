import { useEffect, useState } from 'react';

const STATUS = { new: 'Nouvelle', paid: 'Payée', delivered: 'Livrée', cancelled: 'Annulée' };
const TABS = [['dash', 'Tableau de bord'], ['orders', 'Commandes'], ['products', 'Produits'], ['reviews', 'Avis'], ['messages', 'Messages']];
const EMPTY = { name: '', description: '', image: '', durations: [{ label: '1 mois', price: 1000 }], active: true };
const fmt = (d) => new Date(d).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });

const toImg = (file) => new Promise((ok, ko) => {
  const r = new FileReader();
  r.onload = () => {
    const i = new Image();
    i.onload = () => {
      const s = Math.min(1, 800 / Math.max(i.width, i.height));
      const c = document.createElement('canvas');
      c.width = i.width * s; c.height = i.height * s;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      x.drawImage(i, 0, 0, c.width, c.height);
      ok(c.toDataURL('image/jpeg', 0.8));
    };
    i.onerror = ko; i.src = r.result;
  };
  r.readAsDataURL(file);
});

export default function Admin() {
  const [key, setKey] = useState(sessionStorage.getItem('k') || '');
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState('dash');
  const [data, setData] = useState({ orders: [], products: [], reviews: [], messages: [] });
  const [toast, setToast] = useState('');
  const [edit, setEdit] = useState(null);
  const H = { 'Content-Type': 'application/json', 'x-admin-key': key };
  const say = (m) => { setToast(m); setTimeout(() => setToast(''), 2200); };

  async function load(silent) {
    try {
      const get = (u) => fetch(u, { headers: H }).then((r) => { if (!r.ok) throw new Error('auth'); return r.json(); });
      const [orders, products, reviews, messages] = await Promise.all(['orders', 'products', 'reviews', 'messages'].map((n) => get('/api/' + n)));
      setData({ orders, products, reviews, messages });
      sessionStorage.setItem('k', key); setAuthed(true);
    } catch { if (!silent) say('Clé invalide'); setAuthed(false); }
  }
  useEffect(() => { if (key) load(true); }, []);
  const call = async (url, method, body, msg) => {
    const r = await fetch(url, { method, headers: H, body: body && JSON.stringify(body) });
    if (!r.ok) return say((await r.json()).error || 'Erreur');
    msg && say(msg); load(true);
  };

  if (!authed) return (
    <div className="login">
      <form className="panel" onSubmit={(e) => { e.preventDefault(); load(); }}>
        <img src="/logo.png" alt="" />
        <h2 className="serif">Espace <em>admin</em></h2>
        <input type="password" placeholder="Clé admin" value={key} onChange={(e) => setKey(e.target.value)} autoFocus />
        <button className="pill red full">Se connecter</button>
      </form>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );

  const { orders, products, reviews, messages } = data;
  const revenue = orders.filter((o) => ['paid', 'delivered'].includes(o.status)).reduce((s, o) => s + (o.price || 0), 0);
  const badge = { orders: orders.filter((o) => o.status === 'new').length, reviews: reviews.filter((r) => !r.approved).length, messages: messages.filter((m) => !m.read).length };

  return (
    <div className="adm">
      <aside>
        <div className="brand"><img src="/logo.png" alt="" /><span>NX <em>ADMIN</em></span></div>
        {TABS.map(([id, t]) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => { setTab(id); setEdit(null); }}>
            {t}{badge[id] > 0 && <i>{badge[id]}</i>}
          </button>
        ))}
        <a href="/" className="back">← Voir le site</a>
        <button className="out" onClick={() => { sessionStorage.removeItem('k'); setAuthed(false); setKey(''); }}>Déconnexion</button>
      </aside>
      <section className="adm-main" key={tab}>
        {tab === 'dash' && (<>
          <h1 className="serif">Tableau de <em>bord</em></h1>
          <div className="stats">
            <div className="stat"><small>Commandes</small><b>{orders.length}</b></div>
            <div className="stat ice"><small>Nouvelles</small><b>{badge.orders}</b></div>
            <div className="stat rd"><small>Chiffre d’affaires</small><b>{revenue.toLocaleString('fr-FR')} DA</b></div>
            <div className="stat"><small>Produits actifs</small><b>{products.filter((p) => p.active).length}</b></div>
          </div>
          <h3>Dernières commandes</h3>
          <OrdersTable list={orders.slice(0, 5)} call={call} />
        </>)}
        {tab === 'orders' && (<><h1 className="serif">Com<em>mandes</em></h1><OrdersTable list={orders} call={call} /></>)}
        {tab === 'products' && (edit
          ? <ProductForm init={edit} onCancel={() => setEdit(null)} say={say}
              onSave={async (p) => { await call(p._id ? `/api/products?id=${p._id}` : '/api/products', p._id ? 'PUT' : 'POST', p, 'Produit enregistré'); setEdit(null); }} />
          : (<>
            <div className="bar"><h1 className="serif">Pro<em>duits</em></h1><button className="pill red" onClick={() => setEdit(EMPTY)}>+ Nouveau produit</button></div>
            <div className="grid">{products.map((p) => (
              <div className={`pcard ${p.active ? '' : 'off'}`} key={p._id}>
                <div className="pimg">{p.image ? <img src={p.image} alt="" /> : <img className="ph" src="/logo.png" alt="" />}</div>
                <div className="pbody">
                  <h3>{p.name}</h3>
                  <p className="muted">{p.durations.map((d) => `${d.label}: ${d.price} DA`).join(' · ')}</p>
                  <div className="row-btn">
                    <button className="pill ghost sm" onClick={() => setEdit(p)}>Modifier</button>
                    <button className="pill ghost sm" onClick={() => call(`/api/products?id=${p._id}`, 'PUT', { ...p, active: !p.active }, p.active ? 'Masqué' : 'Affiché')}>{p.active ? 'Masquer' : 'Afficher'}</button>
                    <button className="pill danger sm" onClick={() => confirm('Supprimer ce produit ?') && call(`/api/products?id=${p._id}`, 'DELETE', null, 'Supprimé')}>Supprimer</button>
                  </div>
                </div>
              </div>))}</div>
          </>))}
        {tab === 'reviews' && (<><h1 className="serif">Avis <em>clients</em></h1>
          <div className="stack">{reviews.length === 0 && <p className="muted">Aucun avis.</p>}{reviews.map((r) => (
            <div className="rcard" key={r._id}>
              <div className="bar"><span className="stars">{'★'.repeat(r.rating)}</span><span className={`badge ${r.approved ? 'delivered' : 'new'}`}>{r.approved ? 'Publié' : 'En attente'}</span></div>
              <p>« {r.text} »</p><b>{r.name}</b>
              <div className="row-btn">
                <button className="pill ghost sm" onClick={() => call(`/api/reviews?id=${r._id}`, 'PATCH', { approved: !r.approved }, r.approved ? 'Dépublié' : 'Publié')}>{r.approved ? 'Dépublier' : 'Publier'}</button>
                <button className="pill danger sm" onClick={() => call(`/api/reviews?id=${r._id}`, 'DELETE', null, 'Supprimé')}>Supprimer</button>
              </div>
            </div>))}</div></>)}
        {tab === 'messages' && (<><h1 className="serif">Mes<em>sages</em></h1>
          <div className="stack">{messages.length === 0 && <p className="muted">Aucun message.</p>}{messages.map((m) => (
            <div className={`rcard ${m.read ? '' : 'unread'}`} key={m._id}>
              <div className="bar"><b>{m.name || 'Anonyme'}</b><small className="muted">{fmt(m.createdAt)}</small></div>
              <small className="muted">{[m.email, m.phone].filter(Boolean).join(' · ')}</small>
              <p>{m.message}</p>
              <div className="row-btn">
                {m.phone && <a className="pill ghost sm" target="_blank" rel="noreferrer" href={`https://wa.me/${m.phone.replace(/\D/g, '')}`}>WhatsApp</a>}
                <button className="pill ghost sm" onClick={() => call(`/api/messages?id=${m._id}`, 'PATCH', { read: !m.read })}>{m.read ? 'Marquer non lu' : 'Marquer lu'}</button>
                <button className="pill danger sm" onClick={() => call(`/api/messages?id=${m._id}`, 'DELETE', null, 'Supprimé')}>Supprimer</button>
              </div>
            </div>))}</div></>)}
      </section>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function OrdersTable({ list, call }) {
  if (!list.length) return <p className="muted">Aucune commande.</p>;
  return (
    <div className="tw"><table>
      <thead><tr><th>Client</th><th>Produit</th><th>Prix</th><th>Paiement</th><th>Date</th><th>Statut</th></tr></thead>
      <tbody>{list.map((o) => (
        <tr key={o._id}>
          <td><b>{o.name}</b><br /><a className="lnk" target="_blank" rel="noreferrer" href={`https://wa.me/${o.phone.replace(/\D/g, '')}`}>{o.phone}</a></td>
          <td>{o.product}<br /><small className="muted">{o.duration}</small></td>
          <td><b>{o.price} DA</b></td><td>{o.payment}</td><td><small>{fmt(o.createdAt)}</small></td>
          <td><select className={`badge ${o.status}`} value={o.status} onChange={(e) => call(`/api/orders?id=${o._id}`, 'PATCH', { status: e.target.value }, 'Statut mis à jour')}>
            {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></td>
        </tr>))}</tbody>
    </table></div>
  );
}

function ProductForm({ init, onSave, onCancel, say }) {
  const [p, setP] = useState(init);
  const setD = (i, k, v) => setP({ ...p, durations: p.durations.map((d, j) => (j === i ? { ...d, [k]: k === 'price' ? Number(v) : v } : d)) });
  async function pick(e) {
    const f = e.target.files[0]; if (!f) return;
    try { setP({ ...p, image: await toImg(f) }); } catch { say('Image illisible'); }
  }
  return (
    <form className="panel wide" onSubmit={(e) => { e.preventDefault(); onSave(p); }}>
      <h2 className="serif">{p._id ? 'Modifier le ' : 'Nouveau '}<em>produit</em></h2>
      <div className="two">
        <div>
          <label className="drop">
            {p.image ? <img src={p.image} alt="" /> : <span>Cliquez pour ajouter une image</span>}
            <input type="file" accept="image/*" hidden onChange={pick} />
          </label>
          {p.image && <button type="button" className="pill danger sm mt" onClick={() => setP({ ...p, image: '' })}>Retirer l’image</button>}
        </div>
        <div>
          <input required placeholder="Nom du produit" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} />
          <textarea placeholder="Description" value={p.description} onChange={(e) => setP({ ...p, description: e.target.value })} />
          <h4>Durées & prix (DA)</h4>
          {p.durations.map((d, i) => (
            <div className="drow" key={i}>
              <input placeholder="Ex : 1 mois" value={d.label} onChange={(e) => setD(i, 'label', e.target.value)} />
              <input type="number" min="0" placeholder="Prix" value={d.price} onChange={(e) => setD(i, 'price', e.target.value)} />
              <button type="button" className="pill danger sm" onClick={() => setP({ ...p, durations: p.durations.filter((_, j) => j !== i) })}>×</button>
            </div>))}
          <button type="button" className="pill ghost sm" onClick={() => setP({ ...p, durations: [...p.durations, { label: '', price: 0 }] })}>+ Ajouter une durée</button>
        </div>
      </div>
      <div className="row-btn mt">
        <button className="pill red">Enregistrer</button>
        <button type="button" className="pill ghost" onClick={onCancel}>Annuler</button>
      </div>
    </form>
  );
}
