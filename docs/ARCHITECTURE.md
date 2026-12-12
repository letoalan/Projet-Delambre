# Architecture de Delambre

## Vue d'ensemble

Delambre suit une architecture strictement statique et local-first :

```text
Sources ouvertes ──► [Constructeur Python] ──► JSON versionnés (public/data/) ──► [Application statique]
(tables, API, docs)    Validation JSON Schema      manifest.json + SHA-256          Calcul client + Globe 3D
```

Aucun serveur applicatif n'est exécuté en production. L'application est hébergée sur GitLab Pages.

## Couches principales

1. **`schemas/`** : Source de vérité des contrats de données (JSON Schema Draft 2020-12).
2. **`builder/`** : Package Python (`delambre_builder`) responsable de la collecte, de la validation, du calcul par intervalles, de la décomposition de variance et de l'assemblage du dossier `web/public/data/` + `manifest.json`.
3. **`data-raw/`** : Manifest des sources datées et snapshots bruts légers.
4. **`web/`** : Application TypeScript + Vite + Zustand + Zod + MapLibre GL JS :
   - `src/core/` : schémas Zod, formules de calcul, propagation d'incertitude, décomposition de variance, règles de preuve.
   - `src/services/` : chargement des données, cartographie MapLibre, banc d'essai navigateur, persistance IndexedDB.
   - `src/app/` : état global et vues accessibles.

## Sécurité et vie privée

- Aucune adresse IP d'élève n'est collectée, transmise ni stockée.
- Aucune clé d'API côté client. Les clés d'accès aux sources de données vivent uniquement dans les variables CI masquées côté `builder/`.
- Les sessions et exports/imports sont stockés localement dans le navigateur (IndexedDB / fichiers JSON).
