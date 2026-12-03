import { useEffect, useState } from 'react';
const WA = import.meta.env.VITE_WHATSAPP || '';
const PAYMENTS = ['BaridiMob', 'CCP', 'Edahabia', 'CIB', 'Flexy'];
const FAQ = [
  ['Comment passer commande ?', 'Choisissez une offre, cliquez sur « Commander », remplissez le formulaire puis confirmez sur WhatsApp. Nous vous guidons pour le paiement.'],
  ['Quels moyens de paiement acceptez-vous ?', 'BaridiMob, CCP, Edahabia, CIB et Flexy.'],
  ['Combien de temps pour recevoir mon service ?', 'La livraison se fait après confirmation du paiement, généralement en quelques minutes pendant nos heures d’ouverture.'],
  ['Que faire si j’ai un problème ?', 'Écrivez-nous sur WhatsApp ou via la page Contact avec votre numéro de commande. Nous revenons vers vous rapidement.'],
  ['Puis-je être remboursé ?', 'Si nous ne pouvons pas livrer votre commande, elle est remboursée. Contactez-nous avec votre numéro de commande.'],
  ['Mes données sont-elles protégées ?', 'Nous utilisons vos informations uniquement pour traiter votre commande et ne les revendons jamais.']
];

const go = (to) => { history.pushState({}, '', to); window.dispatchEvent(new Event('nav')); window.scrollTo(0, 0); };
const L = ({ to, children, className }) => <a href={to} className={className} onClick={(e) => { e.preventDefault(); go(to); }}>{children}</a>;
const post = (url, body) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  .then(async (r) => { const d = await r.json(); if (!r.ok) throw new Error(d.error); return d; });
const Stars = ({ n }) => <span className="stars">{'★'.repeat(n)}<i>{'★'.repeat(5 - n)}</i></span>;

export default function App() {
  const [path, setPath] = useState(location.pathname);
  useEffect(() => {
    const f = () => setPath(location.pathname);
    addEventListener('popstate', f); addEventListener('nav', f);
    return () => { removeEventListener('popstate', f); removeEventListener('nav', f); };
  }, []);
  const Page = { '/faq': Faq, '/avis': Avis, '/contact': Contact }[path] || Home;
  return (
    <>
      <header className="nav">
        <L to="/" className="brand"><img src="/logo.png" alt="" /><span>NX <em>STORE</em></span></L>
        <nav>
          {[['/', 'Accueil'], ['/#offers', 'Offres'], ['/avis', 'Avis'], ['/faq', 'FAQ'], ['/contact', 'Contact']].map(([to, t]) =>
            <L key={to} to={to} className={path === to ? 'on' : ''}>{t}</L>)}
        </nav>
        <a className="pill red" href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer">WhatsApp</a>
      </header>
      <main key={path}><Page /></main>
      <footer>
        <div className="foot">
          <div><b className="serif">NX <em>STORE</em></b><p>Vos services numériques, livrés rapidement avec un support réactif.</p></div>
          <div><b>Liens</b><L to="/faq">FAQ</L><L to="/avis">Avis clients</L><L to="/contact">Contact</L></div>
          <div><b>Paiement</b><span>{PAYMENTS.join(' · ')}</span></div>
        </div>
        <small>© {new Date().getFullYear()} NX STORE — Tous droits réservés.</small>
      </footer>
    </>
  );
}

function Home() {
  const [products, setProducts] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [sel, setSel] = useState(null);
  useEffect(() => {
    fetch('/api/products').then((r) => r.json()).then((d) => setProducts(Array.isArray(d) ? d : [])).catch(() => setProducts([]));
    fetch('/api/reviews').then((r) => r.json()).then((d) => setReviews(Array.isArray(d) ? d.slice(0, 3) : [])).catch(() => {});
    if (location.hash === '#offers') setTimeout(() => document.getElementById('offers')?.scrollIntoView(), 100);
  }, []);
  return (
    <>
      <section className="hero">
        <div className="hero-txt">
          <span className="tag">Services numériques</span>
          <h1 className="serif">Vos services, <em>sans attente</em></h1>
          <p>Activation rapide, paiement local et support WhatsApp. Choisissez votre offre, on s’occupe du reste.</p>
          <div className="row-btn">
            <a className="pill red" href="#offers" onClick={(e) => { e.preventDefault(); document.getElementById('offers').scrollIntoView({ behavior: 'smooth' }); }}>Voir les offres</a>
            <L to="/contact" className="pill ghost">Nous contacter</L>
          </div>
        </div>
        <div className="arch"><img src="/logo.png" alt="NX STORE" /></div>
        <div className="mini ice"><b>RAPIDE</b>Livraison après confirmation du paiement</div>
        <div className="mini rd"><b>SUPPORT</b>Une équipe joignable sur WhatsApp</div>
      </section>
      <div className="ribbon"><div>{Array(8).fill('NX STORE ✦ ACTIVATION RAPIDE ✦ SUPPORT WHATSAPP ✦ PAIEMENT LOCAL ✦ ').join('')}</div></div>
      <section id="offers" className="wrap">
        <span className="tag">Catalogue</span>
        <h2 className="serif">Nos <em>offres</em></h2>
        {products === null && <p className="muted">Chargement…</p>}
        {products?.length === 0 && <p className="muted">Aucune offre pour le moment.</p>}
        <div className="grid">
          {products?.map((p) => (
            <article className="pcard" key={p._id}>
              <div className="pimg">{p.image ? <img src={p.image} alt={p.name} loading="lazy" /> : <img className="ph" src="/logo.png" alt="" />}</div>
              <div className="pbody">
                <h3>{p.name}</h3>
                <p className="muted">{p.description}</p>
                <ul>{p.durations.map((d) => <li key={d.label}><span>{d.label}</span><b>{d.price} DA</b></li>)}</ul>
                <button className="pill red full" onClick={() => setSel(p)}>Commander</button>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="wrap">
        <span className="tag">Simple</span>
        <h2 className="serif">3 étapes, <em>c’est tout</em></h2>
        <div className="grid steps">
          {['Choisissez votre offre', 'Remplissez la commande et payez', 'Recevez votre service sur WhatsApp'].map((t, i) =>
            <div className={`step ${i === 1 ? 'ice' : ''}`} key={t}><span className="serif">0{i + 1}</span>{t}</div>)}
        </div>
      </section>
      {reviews.length > 0 && (
        <section className="wrap">
          <span className="tag">Témoignages</span>
          <h2 className="serif">Ils nous font <em>confiance</em></h2>
          <div className="grid">{reviews.map((r) => <ReviewCard key={r._id} r={r} />)}</div>
          <L to="/avis" className="pill ghost mt">Tous les avis</L>
        </section>
      )}
      {sel && <OrderModal product={sel} onClose={() => setSel(null)} />}
    </>
  );
}

const ReviewCard = ({ r }) => (
  <div className="rcard"><Stars n={r.rating} /><p>« {r.text} »</p><b>{r.name}</b></div>
);

function OrderModal({ product, onClose }) {
  const [f, setF] = useState({ name: '', phone: '', email: '', note: '', duration: product.durations[0]?.label, payment: PAYMENTS[0] });
  const [st, setSt] = useState({ busy: false, err: '', done: null });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setSt({ busy: true, err: '', done: null });
    try { setSt({ busy: false, err: '', done: await post('/api/orders', { ...f, productId: product._id }) }); }
    catch (er) { setSt({ busy: false, err: er.message, done: null }); }
  }
  const d = st.done;
  const msg = d && encodeURIComponent(`Bonjour NX STORE, commande #${d.id}\n${d.product} - ${d.duration} - ${d.price} DA\nNom: ${f.name}\nPaiement: ${f.payment}`);
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="x" onClick={onClose}>×</button>
        {d ? (<><h3 className="serif">Commande <em>enregistrée</em></h3><p className="muted">Envoyez-nous la confirmation sur WhatsApp pour finaliser le paiement.</p>
          <a className="pill red full" href={`https://wa.me/${WA}?text=${msg}`} target="_blank" rel="noreferrer">Continuer sur WhatsApp</a></>) : (
          <form onSubmit={submit}>
            <h3 className="serif">{product.name}</h3>
            <select value={f.duration} onChange={set('duration')}>{product.durations.map((x) => <option key={x.label} value={x.label}>{x.label} — {x.price} DA</option>)}</select>
            <input required placeholder="Nom complet" value={f.name} onChange={set('name')} />
            <input required placeholder="Téléphone WhatsApp" value={f.phone} onChange={set('phone')} />
            <input type="email" placeholder="Email (optionnel)" value={f.email} onChange={set('email')} />
            <select value={f.payment} onChange={set('payment')}>{PAYMENTS.map((p) => <option key={p}>{p}</option>)}</select>
            <textarea placeholder="Note (optionnel)" value={f.note} onChange={set('note')} />
            {st.err && <p className="err">{st.err}</p>}
            <button className="pill red full" disabled={st.busy}>{st.busy ? 'Envoi…' : 'Confirmer la commande'}</button>
          </form>)}
      </div>
    </div>
  );
}

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section className="wrap narrow">
      <span className="tag">Aide</span>
      <h1 className="serif">Questions <em>fréquentes</em></h1>
      {FAQ.map(([q, a], i) => (
        <div className={`acc ${open === i ? 'open' : ''}`} key={q}>
          <button onClick={() => setOpen(open === i ? -1 : i)}>{q}<span>+</span></button>
          <div><p>{a}</p></div>
        </div>
      ))}
      <p className="muted">Une autre question ? <L to="/contact" className="lnk">Écrivez-nous</L>.</p>
    </section>
  );
}

function Avis() {
  const [list, setList] = useState(null);
  const [f, setF] = useState({ name: '', rating: 5, text: '' });
  const [st, setSt] = useState({ err: '', ok: false });
  useEffect(() => { fetch('/api/reviews').then((r) => r.json()).then((d) => setList(Array.isArray(d) ? d : [])).catch(() => setList([])); }, []);
  async function submit(e) {
    e.preventDefault();
    try { await post('/api/reviews', f); setSt({ err: '', ok: true }); setF({ name: '', rating: 5, text: '' }); }
    catch (er) { setSt({ err: er.message, ok: false }); }
  }
  return (
    <section className="wrap">
      <span className="tag">Avis clients</span>
      <h1 className="serif">Ce que disent <em>nos clients</em></h1>
      <div className="two">
        <div>
          {list === null && <p className="muted">Chargement…</p>}
          {list?.length === 0 && <p className="muted">Aucun avis pour le moment. Soyez le premier !</p>}
          <div className="stack">{list?.map((r) => <ReviewCard key={r._id} r={r} />)}</div>
        </div>
        <form className="panel" onSubmit={submit}>
          <h3 className="serif">Laisser un <em>avis</em></h3>
          <input required placeholder="Votre nom" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <div className="rate">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} className={n <= f.rating ? 'on' : ''} onClick={() => setF({ ...f, rating: n })}>★</button>)}</div>
          <textarea required placeholder="Votre expérience" value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} />
          {st.err && <p className="err">{st.err}</p>}
          {st.ok && <p className="okmsg">Merci ! Votre avis sera publié après validation.</p>}
          <button className="pill red full">Envoyer</button>
        </form>
      </div>
    </section>
  );
}

function Contact() {
  const [f, setF] = useState({ name: '', email: '', phone: '', message: '' });
  const [st, setSt] = useState({ err: '', ok: false });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    try { await post('/api/messages', f); setSt({ err: '', ok: true }); setF({ name: '', email: '', phone: '', message: '' }); }
    catch (er) { setSt({ err: er.message, ok: false }); }
  }
  return (
    <section className="wrap">
      <span className="tag">Contact</span>
      <h1 className="serif">Parlons-en, <em>on répond vite</em></h1>
      <div className="two">
        <div className="stack">
          <a className="step ice" href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer"><span className="serif">WhatsApp</span>Le moyen le plus rapide de nous joindre</a>
          <div className="step"><span className="serif">Paiement</span>{PAYMENTS.join(' · ')}</div>
        </div>
        <form className="panel" onSubmit={submit}>
          <input placeholder="Nom" value={f.name} onChange={set('name')} />
          <input type="email" placeholder="Email" value={f.email} onChange={set('email')} />
          <input placeholder="Téléphone" value={f.phone} onChange={set('phone')} />
          <textarea required placeholder="Votre message" value={f.message} onChange={set('message')} />
          {st.err && <p className="err">{st.err}</p>}
          {st.ok && <p className="okmsg">Message envoyé, nous revenons vers vous rapidement.</p>}
          <button className="pill red full">Envoyer</button>
        </form>
      </div>
    </section>
  );
}
