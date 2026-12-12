# Changelog

Toutes les modifications notables de Delambre sont consignées dans ce fichier.

## [0.1.0] - 2026-12-12

### Ajouté
- Structure complète du dépôt (`schemas/`, `builder/`, `data-raw/`, `web/`, `docs/`, `.gitlab-ci.yml`).
- Schémas JSON Schema Draft 2020-12 pour les mesures, usages, modèles, zones, réseau, eau, contexte, documents E0–E3, règles de preuve, scénarios et manifest.
- Constructeur Python (`delambre_builder`) avec validation stricte, propagation d'incertitude par intervalles, décomposition de variance et génération de `manifest.json` avec hachages SHA-256.
- Données initiales sourcées pour les 10 zones de la v1 (incluant la zone Chine à risque assumé avec intensité carbone `non_determinable` tant que la source n'est pas validée).
- Application web statique TypeScript/Vite :
  - Calculateur client à propagation d'intervalles + décomposition de variance.
  - Globe 3D MapLibre GL JS avec bascule Mercator au zoom local et vols orchestrés.
  - Fil d'échelles E0 (Monde), E1 (Réseau), E2 (Cluster), E3 (Site) avec fiches « E3 non disponible » explicites sur 3 zones.
  - Vue tabulaire accessible complète et bascule clavier.
  - Banc d'essai navigateur reproductible (WebGPU / WASM) et persistance locale IndexedDB.
