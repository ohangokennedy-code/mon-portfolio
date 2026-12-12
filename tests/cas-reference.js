// Cas de référence calculés à la main. Lancer : node tests/cas-reference.js
const BTP = require('../btp-calculs.js'); const assert = require('assert'); let n = 0;
const ok = (nom, f) => { f(); n++; console.log('OK  ' + nom); };
const near = (a, b, e = 1e-6) => assert(Math.abs(a - b) < e, a + ' != ' + b);
const brut = { bloc: { h: 0.2, l: 0.4, joint: 0 }, pertesPct: 0, hauteur: 3 };

ok('Pièce unique 4x5 : périmètre 18, murs 54 m², 675 agglos', () => {
  const r = BTP.agglos({ ...brut, pieces: [{ l: 4, w: 5 }] });
  near(r.pExt, 18); near(r.sExt, 54); near(r.sInt, 0); assert.equal(r.nExt, 675);
});
ok('Deux pièces avec mur mitoyen : pas de double comptage', () => {
  const r = BTP.agglos({ ...brut, pieces: [{ l: 4, w: 5 }, { l: 4, w: 3 }], perimetreExt: 24,
    baies: [{ l: 0.9, h: 2.1, n: 1, empl: 'int' }, { l: 1.2, h: 1.2, n: 2, empl: 'ext' }] });
  near(r.lCloisons, 4); near(r.sExt, 69.12); near(r.sInt, 10.11); assert.equal(r.nExt, 864); assert.equal(r.nInt, 127);
});
ok('Peinture : murs intérieurs, extérieurs et plafond', () => {
  const a = BTP.agglos({ ...brut, typeExt: 15, pieces: [{ l: 4, w: 5 }, { l: 4, w: 3 }], perimetreExt: 24,
    baies: [{ l: 0.9, h: 2.1, n: 1, empl: 'int' }, { l: 1.2, h: 1.2, n: 2, empl: 'ext' }] });
  const p = BTP.peinture({ agglos: a, couches: 2, rendement: 10, pertesPct: 0, peindreExt: true });
  near(p.sInt, 89.34); near(p.sExt, 72.72); near(p.plafond, 32); assert.equal(p.litres, 39);
});
ok('Béton fc28 25 MPa, 350 kg/m³ : 7 sacs par m³', () => {
  const b = BTP.beton({ dosage: BTP.DOSAGES[25], pertesPct: 0, dalle: { l: 10, w: 8, ep: 0.12 }, poteaux: [{ l: 0.25, w: 0.25, h: 3, n: 8 }] });
  near(b.vTheo, 11.1); assert.equal(b.sacs, 78); near(b.sableM3, 4.44); near(b.gravierM3, 8.88);
});
ok('Carrelage 40x40, 9 par carton = 1,44 m²', () => {
  const c = BTP.carrelage({ surface: 32, carreauL: 40, carreauW: 40, parCarton: 9, pertesPct: 10 });
  near(c.surfCarton, 1.44); assert.equal(c.cartons, 25); assert.equal(c.carreaux, 225);
});
ok('Carrelage : 4 carreaux de 40x40 = 0,64 m² (plus 1,44)', () => {
  near(BTP.carrelage({ surface: 10, carreauL: 40, carreauW: 40, parCarton: 4, pertesPct: 0 }).surfCarton, 0.64);
});
ok('Saisies invalides refusées', () => {
  assert.throws(() => BTP.agglos({ ...brut, pieces: [{ l: -1, w: 5 }] }));
  assert.throws(() => BTP.agglos({ ...brut, pieces: [] }));
  assert.throws(() => BTP.agglos({ ...brut, pieces: [{ l: 4, w: 5 }, { l: 3, w: 3 }] }));
  assert.throws(() => BTP.beton({ dalle: { l: 1, w: 1, ep: -0.1 } }));
  assert.throws(() => BTP.beton({}));
  assert.throws(() => BTP.carrelage({ surface: 0, carreauL: 40, carreauW: 40, parCarton: 9 }));
});
console.log('\n' + n + ' cas de référence validés');
