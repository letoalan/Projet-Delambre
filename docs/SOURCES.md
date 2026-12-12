# Sources et licences

Chaque donnée générée par le constructeur Python est associée à un identifiant de source dans `data-raw/sources_manifest.json` et recopiée dans `web/public/data/manifest.json` avec sa date de collecte et sa licence.

## Sources de référence (v1)

| Identifiant | Domaine | Source | Licence | Statut |
|---|---|---|---|---|
| `src:mlenergy-2025` | Énergie / tokens | ML.ENERGY Benchmark (LLM inference) | CC-BY-4.0 | Intégré |
| `src:ecologits-2025` | Énergie / tokens | EcoLogits Methodology (GenAI Impact) | CC-BY-SA-4.0 | Intégré |
| `src:reasoning-2025` | Modèles de raisonnement | Études publiques 2025 sur DeepSeek-R1 / GPT-4o / Qwen 2.5 | Publications ouvertes | Intégré (bornes) |
| `src:ember-grid-2025` | Intensité carbone | Ember Yearly Electricity Data / facteurs nationaux ouverts | CC-BY-4.0 | Intégré (9 zones ; Chine en attente Phase 5) |
| `src:wue-literature-2025` | Eau (WUE & réseau) | Rapports environnementaux cloud & littérature WUE / EWIF | CC-BY-4.0 / Public | Intégré |
| `src:wri-aqueduct-4` | Stress hydrique | WRI Aqueduct 4.0 | CC-BY-4.0 | Intégré (contexte) |
| `src:era5-1991-2020` | Températures | Copernicus ERA5 (normales 1991–2020) | Copernicus License | Intégré (contexte) |
| `src:sentinel2-eox` | Imagerie satellite | Sentinel-2 cloudless (EOX) | CC BY-NC-SA 4.0 (2018+) | Usage éducatif + mode externe |
| `src:e3-registries` | Dossiers E3 | Registres publics d'urbanisme, enquêtes publiques, portails d'État | Liens sortants uniquement | 7 zones ; 3 fiches « non disponible » |

## Règle de fraîcheur

Chaque source définit une durée de validité (`max_age_days`). Lors du build, toute source dépassant ce seuil déclenche un avertissement dans le rapport de build et dans l'interface.
