// Moteur d'estimation indicative du coût de construction (F CFA HT) — Hango's Concept
// Compatible navigateur (window.BTP_ESTIMATION) et Node.js (module.exports)
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BTP_ESTIMATION = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // =========================================================================
  // TABLE DES RATIOS AU m² DE SURFACE DE PLANCHER — VALIDÉ PAR HANGO (14/12/2026)
  // Valeurs indicatives en F CFA HT / m² (hors terrain, hors VRD).
  // =========================================================================
  const TARIFS_M2 = {
    economique: {
      libelle: 'Économique',
      min: 150000,
      max: 250000
    },
    standard: {
      libelle: 'Standard',
      min: 250000,
      max: 400000
    },
    'haut-standing': {
      libelle: 'Haut standing',
      min: 400000,
      max: 800000
    }
  };

  // HYPOTHÈSE À VALIDER PAR HANGO :
  // Majoration structurelle de +5 % par niveau au-delà du RDC (fondations renforcées,
  // planchers hauts, escaliers, poteaux/poutres supplémentaires).
  const MAJORATION_PAR_ETAGE = 0.05;

  const TYPES_PROJET = {
    'villa-basse': { libelle: 'Villa basse', niveauxMin: 1, niveauxDefaut: 1 },
    'villa-duplex': { libelle: 'Villa duplex / R+1', niveauxMin: 2, niveauxDefaut: 2 },
    immeuble: { libelle: 'Immeuble R+2 et plus', niveauxMin: 3, niveauxDefaut: 3 },
    commerce: { libelle: 'Commerce / local professionnel', niveauxMin: 1, niveauxDefaut: 1 }
  };

  const SURFACE_MIN = 1;
  const SURFACE_MAX = 5000;
  const NIVEAUX_MIN = 1;
  const NIVEAUX_MAX = 10;

  function estimer(params) {
    if (!params || typeof params !== 'object') {
      throw new Error('Paramètres d\'estimation manquants.');
    }

    const type = String(params.type || '');
    const gamme = String(params.gamme || '');
    const surfaceParNiveau = Number(params.surfaceParNiveau);
    const niveaux = Number(params.niveaux);

    if (!Object.prototype.hasOwnProperty.call(TYPES_PROJET, type)) {
      throw new Error('Type de construction non reconnu.');
    }
    if (!Object.prototype.hasOwnProperty.call(TARIFS_M2, gamme)) {
      throw new Error('Gamme de finition non reconnue.');
    }
    if (!Number.isFinite(surfaceParNiveau) || surfaceParNiveau <= 0 || surfaceParNiveau > SURFACE_MAX) {
      throw new Error('La surface bâtie par niveau doit être supérieure à 0 et inférieure ou égale à 5 000 m².');
    }
    if (!Number.isInteger(niveaux) || niveaux < NIVEAUX_MIN || niveaux > NIVEAUX_MAX) {
      throw new Error('Le nombre de niveaux doit être un entier compris entre 1 et 10.');
    }

    const tarif = TARIFS_M2[gamme];
    const surfaceTotale = Math.round(surfaceParNiveau * niveaux * 100) / 100;
    const coefNiveaux = Math.round((1 + MAJORATION_PAR_ETAGE * (niveaux - 1)) * 10000) / 10000;

    const min = Math.round(surfaceTotale * tarif.min * coefNiveaux);
    const max = Math.round(surfaceTotale * tarif.max * coefNiveaux);

    return {
      type: type,
      libelleType: TYPES_PROJET[type].libelle,
      gamme: gamme,
      libelleGamme: tarif.libelle,
      surfaceParNiveau: surfaceParNiveau,
      niveaux: niveaux,
      surfaceTotale: surfaceTotale,
      coefNiveaux: coefNiveaux,
      tarifMinM2: tarif.min,
      tarifMaxM2: tarif.max,
      min: min,
      max: max
    };
  }

  return {
    TARIFS_M2: TARIFS_M2,
    TYPES_PROJET: TYPES_PROJET,
    MAJORATION_PAR_ETAGE: MAJORATION_PAR_ETAGE,
    SURFACE_MIN: SURFACE_MIN,
    SURFACE_MAX: SURFACE_MAX,
    NIVEAUX_MIN: NIVEAUX_MIN,
    NIVEAUX_MAX: NIVEAUX_MAX,
    estimer: estimer
  };
});
