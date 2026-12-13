const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Menu mobile
const nav = document.querySelector('nav'), mb = document.querySelector('.menu-btn');
if (mb) {
  mb.addEventListener('click', () => { const o = nav.classList.toggle('ouvert'); mb.setAttribute('aria-expanded', o); });
  nav.addEventListener('click', e => { if (e.target.tagName === 'A') { nav.classList.remove('ouvert'); mb.setAttribute('aria-expanded', false); } });
}
// Filtres projets
const btns = document.querySelectorAll('.filtres button'), fiches = document.querySelectorAll('.fiche');
btns.forEach(b => b.addEventListener('click', () => {
  btns.forEach(x => x.setAttribute('aria-pressed', x === b));
  fiches.forEach(f => f.hidden = !(b.dataset.f === 'tout' || f.dataset.cat === b.dataset.f));
}));
// Visionneuse d'images
const zoom = document.getElementById('zoom'), zi = zoom.querySelector('img');
const fermer = () => zoom.classList.remove('on');
document.querySelectorAll('[data-zoom]').forEach(i => i.addEventListener('click', () => { zi.src = i.dataset.zoom; zi.alt = i.alt; zoom.classList.add('on'); }));
zoom.addEventListener('click', fermer);
document.addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); });
// Apparition au défilement (avec décalage dans les grilles)
document.querySelectorAll('.grille,.projets,.comp').forEach(g => [...g.children].forEach((c, i) => c.style.transitionDelay = Math.min(i, 8) * 70 + 'ms'));
const apparition = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('vu'); e.target.querySelectorAll('[data-w]').forEach(r => r.style.width = r.dataset.w + '%'); apparition.unobserve(e.target); }
}), { threshold: .15 });
document.querySelectorAll('.rv').forEach(el => apparition.observe(el));
// Lien actif du menu
const liens = [...document.querySelectorAll('nav a[href^="#"]')];
const so = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) liens.forEach(l => l.classList.toggle('actif', l.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
liens.forEach(l => { const s = document.querySelector(l.getAttribute('href')); if (s) so.observe(s); });
// En-tête, barre de progression, parallaxe douce
const header = document.querySelector('header'), prog = document.getElementById('progres'), fond = document.querySelector('.hero-bg');
let attente = false;
function maj() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
  header.classList.toggle('fond', y > 40);
  if (prog) prog.style.width = (h > 0 ? y / h * 100 : 0) + '%';
  if (fond && !reduit && y < innerHeight * 1.2) fond.style.transform = 'translateY(' + y * 0.25 + 'px)';
  attente = false;
}
addEventListener('scroll', () => { if (!attente) { attente = true; requestAnimationFrame(maj); } }, { passive: true });
maj();
// Halo lumineux qui suit le pointeur (ordinateur)
const hero = document.querySelector('.hero.plein');
if (hero && !reduit && matchMedia('(pointer: fine)').matches) {
  hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); hero.style.setProperty('--mx', (e.clientX - r.left) + 'px'); hero.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
}

// Maquette 3D de l'accueil : chargée quand le navigateur est au repos, seulement si l'appareil et la connexion le permettent
(function () {
  if (!hero || reduit) return;
  let ok = false;
  try { const c = document.createElement('canvas'); ok = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) {}
  const cx = navigator.connection || {}, lente = cx.saveData || ['slow-2g', '2g', '3g'].includes(cx.effectiveType);
  if (!ok || lente || (navigator.deviceMemory && navigator.deviceMemory < 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 2)) { hero.classList.add('sans3d'); return; }
  const lancer = () => import('./hero3d.min.js').catch(() => hero.classList.add('sans3d'));
  const attendre = () => ('requestIdleCallback' in window ? requestIdleCallback(lancer, { timeout: 2500 }) : setTimeout(lancer, 800));
  if (document.readyState === 'complete') attendre(); else addEventListener('load', attendre);
})();
// Inclinaison 3D des cartes au pointeur (ordinateur)
if (!reduit && matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('.fiche,.boite').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transition = 'transform .12s'; c.style.transform = `perspective(900px) rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 11).toFixed(2)}deg) translateY(-5px)`;
    });
    c.addEventListener('pointerleave', () => { c.style.transition = ''; c.style.transform = ''; });
  });
}
