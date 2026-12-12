// Menu mobile
const nav=document.querySelector('nav'),mb=document.querySelector('.menu-btn');
mb.addEventListener('click',()=>{const o=nav.classList.toggle('ouvert');mb.setAttribute('aria-expanded',o)});
nav.addEventListener('click',e=>{if(e.target.tagName==='A'){nav.classList.remove('ouvert');mb.setAttribute('aria-expanded',false)}});
// Filtres projets
const btns=document.querySelectorAll('.filtres button'),fiches=document.querySelectorAll('.fiche');
btns.forEach(b=>b.addEventListener('click',()=>{
  btns.forEach(x=>x.setAttribute('aria-pressed',x===b));
  fiches.forEach(f=>f.hidden=!(b.dataset.f==='tout'||f.dataset.cat===b.dataset.f));
}));
// Visionneuse d'images (plans, rendus, devis)
const zoom=document.getElementById('zoom'),zi=zoom.querySelector('img');
document.querySelectorAll('[data-zoom]').forEach(i=>i.addEventListener('click',()=>{zi.src=i.dataset.zoom;zi.alt=i.alt;zoom.classList.add('on')}));
zoom.addEventListener('click',()=>zoom.classList.remove('on'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')zoom.classList.remove('on')});
// Barres de compétences : se remplissent à l'apparition
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.style.width=e.target.dataset.w+'%';io.unobserve(e.target)}}),{threshold:.4});
document.querySelectorAll('.remplit').forEach(b=>io.observe(b));
// Lien actif dans le menu
const liens=[...document.querySelectorAll('nav a[href^="#"]')];
const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)liens.forEach(l=>l.classList.toggle('actif',l.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-40% 0px -55% 0px'});
liens.forEach(l=>{const s=document.querySelector(l.getAttribute('href'));if(s)so.observe(s)});
