/* BTP Suite : moteur de calcul (fonctions pures, sans lien avec la page).
   Toutes les hypothèses sont des paramètres modifiables. Résultats = estimations indicatives. */
(function (root) {
  const num = (v, nom, { min = 0, strict = false } = {}) => {
    const x = typeof v === 'number' ? v : parseFloat(v);
    if (!Number.isFinite(x)) throw new Error(nom + ' : valeur manquante ou invalide.');
    if (x < min || (strict && x === min)) throw new Error(nom + ' : la valeur doit être ' + (strict ? 'supérieure à ' : 'au moins ') + min + '.');
    return x;
  };
  const opt = (v) => { const x = parseFloat(v); return Number.isFinite(x) ? x : 0; };
  const area = (b) => opt(b.l) * opt(b.h) * (b.n === undefined || b.n === '' ? 1 : opt(b.n));

  /* ---------- 1. AGGLOS ----------
     pieces : dimensions intérieures. Un mur mitoyen apparaît dans les périmètres de deux pièces :
     longueur des cloisons = (somme des périmètres - périmètre extérieur) / 2, donc jamais compté deux fois. */
  function agglos(o) {
    const h = num(o.hauteur, 'Hauteur des murs', { strict: true });
    const pieces = (o.pieces || []).map(p => ({ l: opt(p.l), w: opt(p.w), p: opt(p.p) }));
    pieces.forEach((p, i) => { if (p.l < 0 || p.w < 0 || p.p < 0) throw new Error('Pièce ' + (i + 1) + ' : dimensions négatives.'); });
    const valides = pieces.filter(p => p.p > 0 || (p.l > 0 && p.w > 0));
    if (!valides.length) throw new Error('Ajoutez au moins une pièce avec ses dimensions.');
    const sommeP = valides.reduce((s, p) => s + (p.p > 0 ? p.p : 2 * (p.l + p.w)), 0);
    const surfaceSol = valides.reduce((s, p) => s + p.l * p.w, 0);
    let pExt = opt(o.perimetreExt);
    if (!(pExt > 0)) {
      if (valides.length === 1) pExt = sommeP;
      else throw new Error('Indiquez le périmètre extérieur des murs (mesuré à l\'intérieur du bâtiment) : il sert à séparer murs extérieurs et cloisons.');
    }
    const avertissements = [];
    if (pExt > sommeP + 0.01) avertissements.push('Le périmètre extérieur dépasse la somme des périmètres des pièces : vérifiez vos mesures.');
    const lCloisons = Math.max(0, (sommeP - pExt) / 2);
    const baies = o.baies || [];
    const ouvExt = baies.filter(b => b.empl !== 'int').reduce((s, b) => s + area(b), 0);
    const ouvInt = baies.filter(b => b.empl === 'int').reduce((s, b) => s + area(b), 0);
    const sExt = Math.max(0, pExt * h - ouvExt);
    const sInt = Math.max(0, lCloisons * h - ouvInt);
    const bloc = o.bloc || {};
    const bh = bloc.h ?? 0.20, bl = bloc.l ?? 0.40, j = bloc.joint ?? 0.01;
    const parM2 = 1 / ((bh + j) * (bl + j));
    const pertes = opt(o.pertesPct) / 100;
    const nExt = Math.ceil(sExt * parM2 * (1 + pertes) - 1e-9);
    const nInt = Math.ceil(sInt * parM2 * (1 + pertes) - 1e-9);
    return { sommeP, surfaceSol, pExt, lCloisons, sExt, sInt, ouvExt, ouvInt, parM2, pertesPct: pertes * 100,
             nExt, nInt, typeExt: o.typeExt, typeInt: o.typeInt, hauteur: h, epExtCm: opt(o.typeExt), avertissements };
  }

  /* ---------- 2. BÉTON ---------- */
  /* Dimensionnement : BAEL 91 r99 (voir btp-bael.js). Composition type pour fc28 = 25 MPa ; toute autre résistance relève d'une étude de formulation. Adaptation au chantier : décision du conducteur ou de l'ingénieur des travaux. */
  const DOSAGES = { 25: { ciment: 350, sable: 0.40, gravier: 0.80 } }; // fc28 = 25 MPa (BAEL 91 r99) : composition type du béton armé courant
  function beton(o) {
    const d = o.dosage || DOSAGES[25];
    const ciment = num(d.ciment, 'Dosage en ciment (kg/m³)', { strict: true });
    const sable = num(d.sable, 'Sable (m³ par m³ de béton)', { strict: true });
    const gravier = num(d.gravier, 'Gravier (m³ par m³ de béton)', { strict: true });
    const pertes = num(o.pertesPct ?? 5, 'Pertes (%)') / 100;
    const brouette = num(o.brouetteL ?? 60, 'Volume de la brouette (L)', { strict: true }) / 1000;
    const det = [];
    const ajoute = (nom, v) => { if (v > 0) det.push({ nom, vol: v }); };
    const dl = opt(o.dalle && o.dalle.l), dw = opt(o.dalle && o.dalle.w), de = opt(o.dalle && o.dalle.ep);
    [dl, dw, de].forEach(x => { if (x < 0) throw new Error('Dallage : dimensions négatives.'); });
    ajoute('Dallage', dl * dw * de);
    (o.poteaux || []).forEach((p, i) => ajoute('Poteaux type ' + (i + 1), opt(p.l) * opt(p.w) * opt(p.h) * opt(p.n)));
    const c = o.circ || {};
    ajoute('Poteaux circulaires', Math.PI * opt(c.r) ** 2 * opt(c.h) * opt(c.n));
    const ch = o.chainage || {}; ajoute('Chaînage', opt(ch.w) * opt(ch.h) * opt(ch.ld));
    const li = o.linteau || {}; ajoute('Linteaux', opt(li.w) * opt(li.h) * opt(li.ld));
    const toutes = [dl, dw, de, ...(o.poteaux || []).flatMap(p => [p.l, p.w, p.h, p.n]), c.r, c.h, c.n, ch.w, ch.h, ch.ld, li.w, li.h, li.ld];
    if (toutes.some(x => opt(x) < 0)) throw new Error('Une dimension est négative.');
    const vTheo = det.reduce((s, x) => s + x.vol, 0);
    if (!(vTheo > 0)) throw new Error('Renseignez au moins un ouvrage en béton avec ses dimensions.');
    const vAppro = vTheo * (1 + pertes);
    return { detail: det, vTheo, vAppro, pertesPct: pertes * 100, cimentKgM3: ciment,
             sacs: Math.ceil(vAppro * ciment / 50 - 1e-9), sableM3: vAppro * sable, gravierM3: vAppro * gravier,
             brouettesSable: Math.ceil(vAppro * sable / brouette - 1e-9), brouettesGravier: Math.ceil(vAppro * gravier / brouette - 1e-9), brouetteL: brouette * 1000 };
  }

  /* ---------- 3. PEINTURE ----------
     Murs intérieurs : la somme des périmètres des pièces donne déjà les deux faces des cloisons.
     Une ouverture dans une cloison retire 2 faces, une ouverture extérieure retire 1 face intérieure + 1 face extérieure. */
  function peinture(o) {
    const a = o.agglos; if (!a) throw new Error('Calculez d\'abord les agglos : la surface des murs en dépend.');
    const couches = num(o.couches ?? 2, 'Nombre de couches', { min: 1 });
    const rend = num(o.rendement ?? 10, 'Rendement (m²/L par couche)', { strict: true });
    const pertes = num(o.pertesPct ?? 5, 'Pertes (%)') / 100;
    const sInt = Math.max(0, a.sommeP * a.hauteur - a.ouvExt - 2 * a.ouvInt);
    const sExt = o.peindreExt ? Math.max(0, (a.pExt + 8 * (a.epExtCm / 100)) * a.hauteur - a.ouvExt) : 0;
    const plafondSaisi = opt(o.plafond);
    const plafond = plafondSaisi > 0 ? plafondSaisi : a.surfaceSol;
    const litres = Math.ceil((sInt + sExt + plafond) * couches / rend * (1 + pertes) - 1e-9);
    return { sInt, sExt, plafond, couches, litres, pots4: Math.ceil(litres / 4), pots10: Math.ceil(litres / 10), rendement: rend, pertesPct: pertes * 100 };
  }

  /* ---------- 4. CARRELAGE ---------- */
  function carrelage(o) {
    const surface = num(o.surface, 'Surface à carreler (m²)', { strict: true });
    const cl = num(o.carreauL, 'Longueur du carreau (cm)', { strict: true }), cw = num(o.carreauW, 'Largeur du carreau (cm)', { strict: true });
    const parCarton = Math.round(num(o.parCarton, 'Carreaux par carton', { min: 1 }));
    const pertes = num(o.pertesPct ?? 10, 'Pertes (%)') / 100;
    const surfCarton = parCarton * (cl / 100) * (cw / 100);
    const besoin = surface * (1 + pertes);
    const cartons = Math.ceil(besoin / surfCarton - 1e-9);
    return { surface, besoin, surfCarton, cartons, carreaux: cartons * parCarton, surfCouverte: cartons * surfCarton, pertesPct: pertes * 100 };
  }

  const API = { agglos, beton, peinture, carrelage, DOSAGES };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.BTP = API;
})(typeof window !== 'undefined' ? window : globalThis);
