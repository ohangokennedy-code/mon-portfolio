// Cas de référence BAEL 91 r99 (valeurs recalculées à part). Lancer : node tests/cas-bael.js
const B = require('../btp-bael.js'); const assert = require('assert'); let n = 0;
const ok = (nom, f) => { f(); n++; console.log('OK  ' + nom); };
const near = (a, b, e) => assert(Math.abs(a - b) < e, a + ' != ' + b);
ok('Matériaux : fbu = 14,17 MPa, fsu = 347,8 MPa, μl = 0,392 (fc28 25, fe 400)', () => {
  const m = B.materiaux(25, 400); near(m.fbu, 14.1667, 1e-3); near(m.fsu, 347.826, 1e-2); near(m.muL, 0.3916, 1e-3); near(m.ft28, 2.1, 1e-9);
});
ok('Poutre 20x50 (d = 0,45), Mu = 0,10 MN.m : Ast = 7,07 cm²', () => {
  const p = B.poutre({ fc28: 25, fe: 400, b: 0.2, d: 0.45, Mu: 0.1 });
  near(p.mu, 0.1743, 1e-3); near(p.z, 0.4066, 1e-3); near(p.AstCalc, 7.071, 0.02); near(p.Amin, 1.087, 0.01);
});
ok('Poutre trop sollicitée : armatures comprimées signalées', () => {
  assert.throws(() => B.poutre({ fc28: 25, fe: 400, b: 0.2, d: 0.3, Mu: 0.1 }), /comprimées/);
});
ok('Poteau 25x25, lf = 2,5 m, Nu = 1 MN : λ = 34,64, As = 12,29 cm²', () => {
  const p = B.poteau({ fc28: 25, fe: 400, a: 0.25, b: 0.25, lf: 2.5, Nu: 1.0 });
  near(p.lam, 34.641, 1e-2); near(p.alpha, 0.7108, 1e-3); near(p.A, 12.286, 0.02); near(p.Amin, 4, 1e-9);
});
ok('Poteau peu chargé : armatures minimales', () => {
  assert.equal(B.poteau({ fc28: 25, fe: 400, a: 0.25, b: 0.25, lf: 2.5, Nu: 0.3 }).A, 4);
});
ok('Poteau trop élancé ou saisie invalide refusés', () => {
  assert.throws(() => B.poteau({ fc28: 25, fe: 400, a: 0.15, b: 0.15, lf: 4, Nu: 0.1 }), /Élancement/);
  assert.throws(() => B.poutre({ fc28: 25, fe: 400, b: -1, d: 0.4, Mu: 0.1 }));
  assert.throws(() => B.poteau({ fc28: 25, fe: 400, a: 0.25, b: 0.25, lf: 2.5 }));
});
ok('Poutre complète 20x50, d 0,45, Mu 0,10, Mser 0,073, Vu 0,08, fissuration préjudiciable', () => {
  const r = B.poutreComplete({ fc28: 25, fe: 400, b: 0.2, h: 0.5, d: 0.45, Mu: 0.1, Mser: 0.073, Vu: 0.08, L: 5, fissuration: 'prejudiciable', phiL: 16 });
  near(r.els.y0, 0.1718, 1e-3); near(r.els.sigmaS0, 262.87, 0.3); near(r.els.sigmaBc0, 10.82, 0.05); near(r.els.sigmaSLim, 201.63, 0.05);
  near(r.els.AsEls, 9.371, 0.02); assert.equal(r.statuts.els, 'conforme avec armatures augmentées');
  near(r.tranchant.tauU, 0.8889, 1e-3); near(r.tranchant.calc, 1.654, 0.01); near(r.tranchant.mini, 2.0, 1e-6); near(r.tranchant.st6, 28.27, 0.05);
  near(r.ancrage.lsParPhi, 35.273, 0.01); near(r.ancrage.tauSu, 2.835, 1e-3);
  assert.equal(r.fleche.dispensee, true);
});
ok('Poutre complète : flèche à calculer si h/L trop faible ; ELS peu préjudiciable sans limite sur l\'acier', () => {
  const r = B.poutreComplete({ fc28: 25, fe: 400, b: 0.2, h: 0.35, d: 0.32, Mu: 0.06, Mser: 0.044, L: 6, fissuration: 'peu' });
  assert.equal(r.fleche.dispensee, false); assert.equal(r.statuts.fleche, 'calcul de flèche requis (non réalisé)');
  assert.equal(r.statuts.tranchant, 'non vérifié'); assert.equal(r.els.sigmaSLim, Infinity);
});
console.log('\n' + n + ' cas BAEL validés');
