// Cas de référence pour l'estimation de coût de construction. Lancer : node tests/cas-estimation.js
const E = require('../btp-estimation.js');
const assert = require('assert');
let n = 0;
const ok = (nom, f) => { f(); n++; console.log('OK  ' + nom); };

ok('Villa basse 120 m² (RDC seul), finition économique : 18 000 000 à 24 000 000 F CFA', () => {
  const r = E.estimer({ type: 'villa-basse', surfaceParNiveau: 120, niveaux: 1, gamme: 'economique' });
  assert.equal(r.surfaceTotale, 120);
  assert.equal(r.coefNiveaux, 1);
  assert.equal(r.min, 18000000);
  assert.equal(r.max, 24000000);
});

ok('Villa duplex 100 m²/niveau (2 niveaux, coef 1,05), finition standard', () => {
  const r = E.estimer({ type: 'villa-duplex', surfaceParNiveau: 100, niveaux: 2, gamme: 'standard' });
  assert.equal(r.surfaceTotale, 200);
  assert.equal(r.coefNiveaux, 1.05);
  assert.equal(r.min, 48300000);
  assert.equal(r.max, 67200000);
});

ok('Immeuble R+3 (4 niveaux, coef 1,15), 250 m²/niveau, haut standing', () => {
  const r = E.estimer({ type: 'immeuble', surfaceParNiveau: 250, niveaux: 4, gamme: 'haut-standing' });
  assert.equal(r.surfaceTotale, 1000);
  assert.equal(r.coefNiveaux, 1.15);
  assert.equal(r.min, 402500000);
  assert.equal(r.max, 575000000);
});

ok('Commerce 80 m², 1 niveau, finition standard', () => {
  const r = E.estimer({ type: 'commerce', surfaceParNiveau: 80, niveaux: 1, gamme: 'standard' });
  assert.equal(r.min, 18400000);
  assert.equal(r.max, 25600000);
});

ok('Bornes maximales acceptées : 5 000 m² et 10 niveaux (coef 1,45)', () => {
  const r = E.estimer({ type: 'immeuble', surfaceParNiveau: 5000, niveaux: 10, gamme: 'economique' });
  assert.equal(r.surfaceTotale, 50000);
  assert.equal(r.coefNiveaux, 1.45);
  assert.equal(r.min, 10875000000);
  assert.equal(r.max, 14500000000);
});

ok('Saisies invalides refusées (surface <= 0, > 5000, niveaux hors 1..10, types/gammes inconnus)', () => {
  assert.throws(() => E.estimer({ type: 'villa-basse', surfaceParNiveau: 0, niveaux: 1, gamme: 'standard' }));
  assert.throws(() => E.estimer({ type: 'villa-basse', surfaceParNiveau: -50, niveaux: 1, gamme: 'standard' }));
  assert.throws(() => E.estimer({ type: 'villa-basse', surfaceParNiveau: 5001, niveaux: 1, gamme: 'standard' }));
  assert.throws(() => E.estimer({ type: 'villa-basse', surfaceParNiveau: 100, niveaux: 0, gamme: 'standard' }));
  assert.throws(() => E.estimer({ type: 'villa-basse', surfaceParNiveau: 100, niveaux: 11, gamme: 'standard' }));
  assert.throws(() => E.estimer({ type: 'villa-basse', surfaceParNiveau: 100, niveaux: 2.5, gamme: 'standard' }));
  assert.throws(() => E.estimer({ type: 'inconnu', surfaceParNiveau: 100, niveaux: 1, gamme: 'standard' }));
  assert.throws(() => E.estimer({ type: 'villa-basse', surfaceParNiveau: 100, niveaux: 1, gamme: 'luxe' }));
});

console.log('\n' + n + ' cas validés');
