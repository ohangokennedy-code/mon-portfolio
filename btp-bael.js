/* BTP Suite : pré-dimensionnement selon le BAEL 91 révisé 99 (état limite ultime).
   Outil d'aide : les notes de calcul restent à valider par l'ingénieur ou le bureau d'études. */
(function (root) {
  const GB = 1.5, GS = 1.15, ES = 200000;
  const num = (v, nom, { min = 0, strict = false, max = Infinity } = {}) => {
    const x = typeof v === 'number' ? v : parseFloat(v);
    if (!Number.isFinite(x)) throw new Error(nom + ' : valeur manquante ou invalide.');
    if (x < min || (strict && x === min)) throw new Error(nom + ' : doit être ' + (strict ? 'supérieur à ' : 'au moins ') + min + '.');
    if (x > max) throw new Error(nom + ' : doit être au plus ' + max + '.');
    return x;
  };
  function materiaux(fc28, fe) {
    fc28 = num(fc28, 'fc28 (MPa)', { strict: true, max: 60 }); fe = num(fe, 'fe (MPa)', { strict: true, max: 500 });
    const fbu = 0.85 * fc28 / GB, fsu = fe / GS, ft28 = 0.6 + 0.06 * fc28;
    const eps = 1000 * fsu / ES, al = 3.5 / (3.5 + eps), muL = 0.8 * al * (1 - 0.4 * al);
    return { fc28, fe, fbu, fsu, ft28, muL };
  }
  /* Poutre rectangulaire, flexion simple, ELU, sans armatures comprimées. Mu en MN.m, Vu en MN, dimensions en m. */
  function poutre(o) {
    const m = materiaux(o.fc28, o.fe);
    const b = num(o.b, 'Largeur b (m)', { strict: true }), d = num(o.d, 'Hauteur utile d (m)', { strict: true });
    const Mu = num(o.Mu, 'Moment ultime Mu (MN.m)', { strict: true });
    const Vu = o.Vu === undefined || o.Vu === '' ? 0 : num(o.Vu, 'Effort tranchant Vu (MN)');
    const mu = Mu / (b * d * d * m.fbu);
    const avert = ['Vérifications non incluses : état limite de service (ELS), flèche, armatures transversales, ancrages.'];
    if (mu > m.muL) throw new Error('μu = ' + mu.toFixed(3) + ' dépasse la limite ' + m.muL.toFixed(3) + ' : des armatures comprimées sont nécessaires. Augmentez la section.');
    const alpha = 1.25 * (1 - Math.sqrt(1 - 2 * mu)), z = d * (1 - 0.4 * alpha);
    const Ast = Mu / (z * m.fsu) * 1e4, Amin = 0.23 * b * d * m.ft28 / m.fe * 1e4;
    const tauU = Vu / (b * d);
    const tauLim = o.fissuration === 'prejudiciable' ? Math.min(0.15 * m.fc28 / GB, 4) : Math.min(0.2 * m.fc28 / GB, 5);
    if (Vu > 0 && tauU > tauLim) avert.push('τu = ' + tauU.toFixed(2) + ' MPa dépasse la limite ' + tauLim.toFixed(2) + ' MPa : augmentez la section.');
    return { ...m, mu, alpha, z, AstCalc: Ast, Amin, Ast: Math.max(Ast, Amin), tauU, tauLim, avertissements: avert };
  }

  /* ---------- Poutre complète : ELU, tranchant (A.5.1), ELS (A.4.5), flèche (B.6.5.1, dispense), scellement (A.6.1) ---------- */
  const AIRE = (phiMm) => Math.PI * (phiMm / 10) ** 2 / 4; // cm²
  function contraintesELS(As, b, d, Mser) { // As en cm², section rectangulaire sans acier comprimé, coefficient d'équivalence 15
    const A = As / 1e4, y = (-15 * A + Math.sqrt((15 * A) ** 2 + 30 * b * A * d)) / b;
    const I = b * y ** 3 / 3 + 15 * A * (d - y) ** 2;
    return { y, I, sigmaBc: Mser * y / I, sigmaS: 15 * Mser * (d - y) / I };
  }
  function poutreComplete(o) {
    const elu = poutre(o), m = materiaux(o.fc28, o.fe);
    const b = num(o.b, 'Largeur b (m)', { strict: true }), d = num(o.d, 'Hauteur utile d (m)', { strict: true });
    const fiss = o.fissuration || 'peu', eta = 1.6;
    const h = o.h === undefined || o.h === '' ? null : num(o.h, 'Hauteur totale h (m)', { strict: true });
    if (h !== null && h <= d) throw new Error('La hauteur totale h doit dépasser la hauteur utile d.');
    const phiL = o.phiL === undefined || o.phiL === '' ? 16 : num(o.phiL, 'Diamètre des barres (mm)', { strict: true });
    const r = { elu, statuts: {} };
    // Effort tranchant, armatures droites (alpha = 90 degres), sans reprise de betonnage, K = 1
    const Vu = o.Vu === undefined || o.Vu === '' ? 0 : num(o.Vu, 'Effort tranchant Vu (MN)');
    if (Vu > 0) {
      const tauU = Vu / (b * d), tauLim = fiss === 'peu' ? Math.min(0.2 * m.fc28 / GB, 5) : Math.min(0.15 * m.fc28 / GB, 4);
      const ft = Math.min(m.ft28, 3.3);
      const calc = Math.max(0, b * GS * (tauU - 0.3 * ft) / (0.9 * m.fe)) * 1e4; // cm²/m
      const mini = 0.4 * b / m.fe * 1e4;
      const ret = Math.max(calc, mini), stMax = Math.min(0.9 * d, 0.40) * 100;
      const st = (phi) => Math.min(AIRE(phi) * 2 / ret * 100, stMax, AIRE(phi) * 2 * m.fe / (0.4 * b * 10) / 10); // cm, cadre à 2 branches
      r.tranchant = { tauU, tauLim, calc, mini, ret, stMax, st6: st(6), st8: st(8), phiTMax: h === null ? null : Math.min(h * 1000 / 35, phiL, b * 1000 / 10) };
      r.statuts.tranchant = tauU <= tauLim ? 'conforme' : 'non conforme';
    } else r.statuts.tranchant = 'non vérifié';
    // ELS
    let AsFinal = elu.Ast;
    const Mser = o.Mser === undefined || o.Mser === '' ? 0 : num(o.Mser, 'Moment de service Mser (MN.m)');
    if (Mser > 0) {
      const sBar = fiss === 'peu' ? Infinity : fiss === 'prejudiciable' ? Math.min(2 / 3 * m.fe, Math.max(0.5 * m.fe, 110 * Math.sqrt(eta * m.ft28))) : Math.min(0.5 * m.fe, 90 * Math.sqrt(eta * m.ft28));
      const bLim = 0.6 * m.fc28, ok = (A) => { const c = contraintesELS(A, b, d, Mser); return c.sigmaBc <= bLim && c.sigmaS <= sBar; };
      const c0 = contraintesELS(elu.Ast, b, d, Mser);
      let A = elu.Ast, n = 0;
      while (!ok(A) && n++ < 20000) A += 0.002;
      if (!ok(A)) throw new Error('ELS non satisfait même avec de fortes armatures : augmentez la section.');
      AsFinal = Math.max(A, elu.Ast);
      r.els = { sigmaBc0: c0.sigmaBc, sigmaS0: c0.sigmaS, y0: c0.y, sigmaBcLim: bLim, sigmaSLim: sBar, AsEls: A, augmentee: A > elu.Ast + 0.01 };
      r.statuts.els = r.els.augmentee ? 'conforme avec armatures augmentées' : 'conforme';
    } else r.statuts.els = 'non vérifié';
    r.AsFinal = AsFinal;
    // Flèche : seule la dispense de calcul est examinée
    const L = o.L === undefined || o.L === '' ? 0 : num(o.L, 'Portée L (m)', { strict: true });
    if (h !== null && L > 0) {
      const mtm0 = o.mtm0 === undefined || o.mtm0 === '' ? 1 : num(o.mtm0, 'Mt/M0', { strict: true });
      const e = 1e-9, c1 = h / L >= 1 / 16 - e, c2 = h / L >= mtm0 / 10 - e, c3 = AsFinal / 1e4 / (b * d) <= 4.2 / m.fe + e, c4 = L <= 8;
      r.fleche = { hSurL: h / L, c1, c2, c3, c4, dispensee: c1 && c2 && c3 && c4 };
      r.statuts.fleche = r.fleche.dispensee ? 'vérification dispensée' : 'calcul de flèche requis (non réalisé)';
    } else r.statuts.fleche = 'non vérifié';
    // Scellement droit des barres HA (psi_s = 1,5)
    const tsu = 0.6 * 1.5 ** 2 * m.ft28, ls = m.fe / (4 * tsu);
    r.ancrage = { tauSu: tsu, lsParPhi: ls, lsCm: ls * phiL / 10, crochetCm: 0.4 * ls * phiL / 10, phiL };
    return r;
  }
  /* Poteau rectangulaire en compression centrée, ELU. Nu en MN, a et b en m, lf en m. */
  function poteau(o) {
    const m = materiaux(o.fc28, o.fe);
    const a = num(o.a, 'Côté a (m)', { strict: true }), b = num(o.b, 'Côté b (m)', { strict: true });
    const lf = num(o.lf, 'Longueur de flambement lf (m)', { strict: true }), Nu = num(o.Nu, 'Effort normal Nu (MN)', { strict: true });
    if (Math.min(a, b) <= 0.02) throw new Error('Section trop petite.');
    const lam = lf * Math.sqrt(12) / Math.min(a, b);
    if (lam > 70) throw new Error('Élancement λ = ' + lam.toFixed(0) + ' supérieur à 70 : augmentez la section ou réduisez lf.');
    const alpha = lam <= 50 ? 0.85 / (1 + 0.2 * (lam / 35) ** 2) : 0.6 * (50 / lam) ** 2;
    const Br = (a - 0.02) * (b - 0.02);
    const Acalc = (Nu / alpha - Br * m.fc28 / (0.9 * GB)) * GS / m.fe * 1e4;
    const B = a * b, Amin = Math.max(4 * 2 * (a + b), 0.2 * B * 100), Amax = 5 * B * 100 * 1; // cm² : 4 cm²/m de périmètre, 0,2 % B ; 5 % B
    const A = Math.max(Acalc, Amin), avert = [];
    if (A > Amax) avert.push('Armatures ' + A.toFixed(1) + ' cm² > 5 % de la section (' + Amax.toFixed(1) + ' cm²) : augmentez la section ou la classe du béton.');
    const cadreSt = Math.min(0.40, a < b ? a + 0.10 : b + 0.10);
    return { ...m, lam, alpha, Br, AcalcCm2: Acalc, Amin, Amax, A, stMaxCm: cadreSt * 100, avertissements: avert };
  }
  /* Composition type du béton armé courant : fc28 = 25 MPa, 350 kg/m3 de ciment (pratique courante). Autres classes : étude de formulation. */
  const COMPOSITION_TYPE = { fc28: 25, ciment: 350, sable: 0.4, gravier: 0.8, eau: 175 };
  const API = { materiaux, poutre, poutreComplete, poteau, COMPOSITION_TYPE };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.BAEL = API;
})(typeof window !== 'undefined' ? window : globalThis);
