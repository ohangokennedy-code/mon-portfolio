# Guide développeur — Hango's Concept (`mon-porfolio`)

Site statique (HTML, CSS, JavaScript vanilla, polices locales WOFF2, images WebP) déployé sur Cloudflare Pages (`https://hangos-concept.pages.dev/`), avec redirection automatique depuis l'ancien lien GitHub Pages.

## Fichiers sources et minifiés

- `portfolio.css` → compilé vers `portfolio.min.css`
- `portfolio.js` → compilé vers `portfolio.min.js`
- `hero3d.min.js` : scène 3D Three.js chargée au repos sur l'accueil (`index.html`).
- Moteurs de calcul :
  - `btp-calculs.js` : calculateur de matériaux (`outils.html`)
  - `btp-bael.js` : pré-dimensionnement BAEL 91 révisé 99 (`etudes.html`)
  - `btp-estimation.js` : estimation indicative de coût de construction (`estimation.html`)

## Régénérer les fichiers minifiés

Aucune dépendance npm requise (Node.js uniquement) :

```bash
node build.js
```

Pour vérifier la syntaxe du JS généré :

```bash
node --check portfolio.min.js
```

## Lancer les tests unitaires

```bash
node tests/cas-reference.js
node tests/cas-bael.js
node tests/cas-estimation.js
```

## Notes sur les tarifs d'estimation

Les ratios F CFA/m² dans `btp-estimation.js` sont isolés dans l'objet `TARIFS_M2` (marqués `À VALIDER PAR HANGO`) pour mise à jour rapide sans toucher à la logique de calcul.
