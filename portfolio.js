// Hango's Concept — Interactions unifiées, 3D au repos et mesure GA4
(function () {
  'use strict';

  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mesure GA4 sécurisée
  function suivre(nom, params) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', nom, params || {});
    }
  }
  window.BTP_TRACK = suivre;

  // Gestion du thème clair / sombre (suit le thème système par défaut)
  (function () {
    const CLE = 'hc-theme';
    const root = document.documentElement;
    const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    const iconSoleil = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
    const iconLune = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

    function themeActuel() {
      return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    }

    function appliquer(t) {
      if (t === 'light') {
        root.setAttribute('data-theme', 'light');
      } else {
        root.setAttribute('data-theme', 'dark');
      }
      if (metaTheme) {
        metaTheme.setAttribute('content', t === 'light' ? '#f4f7fb' : '#06101c');
      }
      majBouton();
    }

    let btnTheme = null;
    function majBouton() {
      if (!btnTheme) return;
      const clair = themeActuel() === 'light';
      btnTheme.innerHTML = clair ? iconLune : iconSoleil;
      const lib = clair ? 'Passer en mode sombre' : 'Passer en mode clair';
      btnTheme.setAttribute('aria-label', lib);
      btnTheme.setAttribute('title', lib);
      btnTheme.setAttribute('aria-pressed', String(clair));
    }

    const bar = document.querySelector('header .bar');
    if (bar) {
      const mbExist = bar.querySelector('.menu-btn');
      let zone = bar.querySelector('.hdr-actions');
      if (!zone) {
        zone = document.createElement('div');
        zone.className = 'hdr-actions';
        if (mbExist) {
          bar.insertBefore(zone, mbExist);
          zone.appendChild(mbExist);
        } else {
          bar.appendChild(zone);
        }
      }
      btnTheme = document.createElement('button');
      btnTheme.type = 'button';
      btnTheme.className = 'theme-btn';
      zone.insertBefore(btnTheme, zone.firstChild);
      btnTheme.addEventListener('click', () => {
        const suivant = themeActuel() === 'light' ? 'dark' : 'light';
        try { localStorage.setItem(CLE, suivant); } catch (e) {}
        appliquer(suivant);
        suivre('toggle_theme', { theme: suivant });
      });
    }

    // Initialisation cohérente avec le script <head>
    let saved = null;
    try { saved = localStorage.getItem(CLE); } catch (e) {}
    if (saved === 'light' || saved === 'dark') {
      appliquer(saved);
    } else {
      appliquer(mq && mq.matches ? 'light' : 'dark');
    }

    if (mq && mq.addEventListener) {
      mq.addEventListener('change', e => {
        let s = null;
        try { s = localStorage.getItem(CLE); } catch (err) {}
        if (s !== 'light' && s !== 'dark') {
          appliquer(e.matches ? 'light' : 'dark');
        }
      });
    }
  })();

  // Menu mobile accessible
  const nav = document.querySelector('nav');
  const mb = document.querySelector('.menu-btn');
  if (mb && nav) {
    const fermerMenu = () => {
      nav.classList.remove('ouvert');
      mb.setAttribute('aria-expanded', 'false');
    };
    mb.addEventListener('click', () => {
      const ouvert = nav.classList.toggle('ouvert');
      mb.setAttribute('aria-expanded', String(ouvert));
    });
    nav.addEventListener('click', e => {
      if (e.target.tagName === 'A') fermerMenu();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('ouvert')) {
        fermerMenu();
        mb.focus();
      }
    });
  }

  // Filtres projets
  const btns = document.querySelectorAll('.filtres button');
  const fiches = document.querySelectorAll('.fiche');
  if (btns.length && fiches.length) {
    btns.forEach(b => b.addEventListener('click', () => {
      btns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      fiches.forEach(f => {
        f.hidden = !(b.dataset.f === 'tout' || f.dataset.cat === b.dataset.f);
      });
    }));
  }

  // Visionneuse d'images
  const zoom = document.getElementById('zoom');
  if (zoom) {
    const zi = zoom.querySelector('img');
    const fermerZoom = () => zoom.classList.remove('on');
    document.querySelectorAll('[data-zoom]').forEach(i => {
      i.addEventListener('click', () => {
        if (zi) {
          zi.src = i.dataset.zoom;
          zi.alt = i.alt || '';
        }
        zoom.classList.add('on');
      });
    });
    zoom.addEventListener('click', fermerZoom);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') fermerZoom();
    });
  }

  // Apparition au défilement avec léger décalage dans les grilles
  document.querySelectorAll('.grille,.grille-2,.projets,.comp,.etapes').forEach(g => {
    [...g.children].forEach((c, i) => {
      c.style.transitionDelay = Math.min(i, 8) * 65 + 'ms';
    });
  });

  const elementsRv = document.querySelectorAll('.rv');
  if (elementsRv.length && 'IntersectionObserver' in window) {
    const apparition = new IntersectionObserver(es => {
      es.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('vu');
          e.target.querySelectorAll('[data-w]').forEach(r => {
            r.style.width = r.dataset.w + '%';
          });
          apparition.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    elementsRv.forEach(el => apparition.observe(el));
  } else {
    elementsRv.forEach(el => {
      el.classList.add('vu');
      el.querySelectorAll('[data-w]').forEach(r => {
        r.style.width = r.dataset.w + '%';
      });
    });
  }

  // Lien actif du menu sur l'accueil
  const liensAncre = [...document.querySelectorAll('nav a[href^="#"]')];
  if (liensAncre.length && 'IntersectionObserver' in window) {
    const so = new IntersectionObserver(es => {
      es.forEach(e => {
        if (e.isIntersecting) {
          liensAncre.forEach(l => l.classList.toggle('actif', l.getAttribute('href') === '#' + e.target.id));
        }
      });
    }, { rootMargin: '-38% 0px -55% 0px' });
    liensAncre.forEach(l => {
      const s = document.querySelector(l.getAttribute('href'));
      if (s) so.observe(s);
    });
  }

  // En-tête, barre de progression, parallaxe douce et bouton retour en haut
  const header = document.querySelector('header');
  const prog = document.getElementById('progres');
  const fond = document.querySelector('.hero-bg');
  const btnHaut = document.getElementById('haut');
  let attente = false;

  function maj() {
    const y = window.scrollY;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (header && !header.classList.contains('fixe')) {
      header.classList.toggle('fond', y > 40);
    }
    if (prog) {
      prog.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    }
    if (btnHaut) {
      btnHaut.classList.toggle('on', y > 450);
    }
    if (fond && !reduit && y < window.innerHeight * 1.2) {
      fond.style.transform = 'translateY(' + (y * 0.22).toFixed(1) + 'px)';
    }
    attente = false;
  }

  window.addEventListener('scroll', () => {
    if (!attente) {
      attente = true;
      requestAnimationFrame(maj);
    }
  }, { passive: true });
  maj();

  if (btnHaut) {
    btnHaut.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduit ? 'auto' : 'smooth' });
    });
  }

  // Halo lumineux qui suit le pointeur (ordinateur)
  const hero = document.querySelector('.hero.plein');
  if (hero && !reduit && matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }

  // Maquette 3D de l'accueil : chargée au repos si appareil et connexion le permettent
  (function () {
    if (!hero || reduit) return;
    let ok = false;
    try {
      const c = document.createElement('canvas');
      ok = !!(c.getContext('webgl2') || c.getContext('webgl'));
    } catch (e) {}
    const cx = navigator.connection || {};
    const lente = cx.saveData || ['slow-2g', '2g', '3g'].includes(cx.effectiveType);
    const petitEcran = window.innerWidth < 768;
    const faible = (navigator.deviceMemory && navigator.deviceMemory < 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4);
    if (!ok || lente || (petitEcran && faible) || (navigator.deviceMemory && navigator.deviceMemory < 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 2)) {
      hero.classList.add('sans3d');
      return;
    }
    const lancer = () => import('./hero3d.min.js').catch(() => hero.classList.add('sans3d'));
    const attendre = () => ('requestIdleCallback' in window ? requestIdleCallback(lancer, { timeout: 2500 }) : setTimeout(lancer, 800));
    if (document.readyState === 'complete') attendre();
    else window.addEventListener('load', attendre);
  })();

  // Inclinaison 3D subtile des cartes au pointeur (ordinateur)
  if (!reduit && matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.fiche,.boite').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transition = 'transform .14s';
        c.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-4px)`;
      });
      c.addEventListener('pointerleave', () => {
        c.style.transition = '';
        c.style.transform = '';
      });
    });
  }

  // Suivi GA4 : clics WhatsApp, demande d'accès et formulaire de contact
  const page = location.pathname.split('/').pop() || 'index.html';
  document.addEventListener('click', e => {
    const lien = e.target.closest('a');
    if (!lien) return;
    if (lien.dataset.ga === 'demander_acces') {
      suivre('request_access', { module: lien.dataset.module || 'devis_pro', page: page });
    }
    if (lien.href && lien.href.indexOf('wa.me') !== -1) {
      suivre('click_whatsapp', {
        offre: lien.dataset.offre || lien.textContent.trim().slice(0, 60) || 'flottant',
        page: page
      });
    }
  });

  const formContact = document.querySelector('form[action*="formspree"]');
  if (formContact) {
    formContact.addEventListener('submit', () => {
      suivre('submit_contact_form', { page: page });
    });
  }
})();
