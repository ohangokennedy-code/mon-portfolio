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
