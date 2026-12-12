# Delambre — Plan d'implémentation

Version 0.2 · 12 décembre 2026 · Statut : décisions du porteur intégrées

> Delambre estime, sous forme de fourchettes sourcées, l'énergie, les émissions de CO₂ et l'eau de l'inférence distante associée à un usage de l'IA, la situe dans des zones géographiques plausibles et la replace dans des contextes territoriaux par échelle. Il ne prétend ni mesurer ce qu'il ne peut pas mesurer, ni attribuer à un usage individuel un effet local.

## 1. Principes directeurs

1. **Pas de simulation factice.** Une valeur absente est vide et marquée `non_determinable`. Aucune valeur de repli silencieuse.
2. **Niveau de preuve explicite** sur chaque donnée : `mesure`, `declare`, `modelise`, `contexte`, `rapporte`, `non_determinable`.
3. **Fourchettes, jamais de valeur unique** pour l'énergie, l'eau et le carbone. Le périmètre est affiché (exclus : fabrication du matériel, entraînement, réseau, terminal).
4. **Pas d'attribution causale individuelle.** Une requête est rapportée à un site par ordre de grandeur, jamais présentée comme cause d'un effet local.
5. **Statique et local-first.** Aucun serveur applicatif, aucune collecte de données personnelles, aucune IP d'élève stockée ni utilisée.
6. **Sources datées.** Chaque valeur porte source, date de collecte, licence.
7. **Accessibilité** : alternative tabulaire de toute visualisation, clavier complet, information jamais portée par la couleur seule, animations désactivables.

## 2. Périmètre et hors-périmètre

**Dans le périmètre :** énergie, CO₂ (location-based) et eau de l'inférence distante ; banc d'essai navigateur (petits modèles) ; globe MapLibre 3D avec 10 zones, échelles E0 à E3 (E3 sur 7 zones) ; contexte territorial (température, stress hydrique).

**Hors périmètre v1 :** tout exécutable local et toute mesure matérielle native (application en ligne uniquement) ; vidéo, son et image haute fidélité en calcul réel (données précalculées uniquement) ; attribution d'impact local ; entraînement des modèles ; comptabilité market-based.

## 3. Architecture générale

```
Sources ouvertes ──► [Constructeur Python] ──► dossier racine JSON versionné ──► [Application statique]
(tables, API, rasters)   validation Zod/JSON Schema     /data/*                    calcul client + globe
                              CI GitLab planifiée                                  GitLab Pages
```

### 3.1 Dépôt

```
delambre/
├─ README.md · LICENSE · CHANGELOG.md · CONTRIBUTING.md
├─ docs/                      # wiki-as-code : un .md par module
│  ├─ ARCHITECTURE.md · METHODOLOGIE.md · SOURCES.md · ACCESSIBILITE.md
├─ schemas/                   # JSON Schema (source de vérité)
├─ builder/                   # Python : construction de la base statique
│  ├─ pyproject.toml
│  ├─ delambre_builder/
│  │  ├─ sources/             # un module par source (fetch + parse + provenance)
│  │  ├─ models/              # profils de modèles, énergie par token
│  │  ├─ geo/                 # zones, réseaux, plages IP cloud
│  │  ├─ climate/             # séries de température
│  │  ├─ water/               # WUE, facteurs d'eau du réseau, Aqueduct
│  │  ├─ compute/             # précalculs et grilles de fourchettes
│  │  ├─ validate.py · build.py
│  └─ tests/
├─ data-raw/                  # snapshots bruts datés (légers) + manifest des sources
├─ web/                       # application statique (TypeScript, Vite)
│  ├─ src/core/               # schémas, calculs, propagation d'incertitude
│  ├─ src/services/           # cartographie, banc d'essai, persistance
│  ├─ src/app/                # vues et état
│  └─ public/data/            # sortie du builder (copiée en CI)
├─ .gitlab-ci.yml
└─ tests/e2e/
```

### 3.2 Choix techniques

| Couche | Choix | Justification |
|---|---|---|
| Builder | Python 3.12 (pandas, xarray, rasterio, pydantic/jsonschema) | Écosystème géospatial, compétences du porteur, 20 zones : pas de besoin de Rust |
| Application | TypeScript, Vite, Zustand, Zod | Même pile qu'Arda (réutilisation des patrons) |
| Cartographie | MapLibre GL JS en projection globe dès la v1 ; bascule Mercator au zoom local | Décision du porteur |
| Banc d'essai | WebLLM / Transformers.js (WebGPU, repli WASM) | Sans installation, sans droits, local |
| Persistance | IndexedDB (sessions), export/import JSON | Local-first |
| Hébergement | GitLab Pages sur la forge des communs numériques | Cahier des charges |

## 4. Modèle de données (JSON)

Chaque valeur numérique est un objet « mesure » :

```json
{
  "min": 0.16, "central": 0.31, "max": 0.60, "unit": "Wh",
  "proof": "modelise",
  "method": "ml-energy-llm-v1",
  "sources": [{"id": "src:mlenergy-2025", "retrieved": "2026-12-12", "license": "CC-BY"}],
  "scope": ["inference_gpu", "pue_inclus"],
  "notes": "Hypothèse de taille de modèle déclarée"
}
```

Fichiers racine (`public/data/`) :

| Fichier | Contenu |
|---|---|
| `manifest.json` | Version, date de build, hachages, liste des sources et licences |
| `usages.json` | Usages (requête type, OCR+RAG, texte long, image, vibe coding) et paramètres de tokens |
| `models.json` | Familles de modèles, fourchettes d'énergie par token (entrée/sortie), incertitude de taille |
| `zones.json` | 10 zones : coordonnées, zone de réseau, régions cloud rattachées, PUE/WUE, niveau E3 |
| `grid.json` | Intensité carbone par zone de réseau (moyenne annuelle datée, profil horaire type si disponible) |
| `water.json` | WUE sur site, facteur d'eau de l'électricité, prélèvement/consommation |
| `context/{zone}.json` | Températures 1991-2020 (agrégats), stress hydrique, indicateurs de bassin |
| `docs/{zone}/E{0-3}.json` | Séries de documents par échelle (lien officiel, date, langue, type de preuve) |
| `scenarios/*.json` | Grilles précalculées usage × contexte × modèle × zone |
| `evidence_rules.json` | Règles d'attribution du niveau de preuve et poids des indices de localisation |

## 5. Constructeur Python

### 5.1 Étapes de build

1. **Collecte** : chaque module `sources/*` télécharge, hache et horodate la source brute dans `data-raw/` (jamais de donnée sans provenance).
2. **Validation** : schémas JSON ; échec bloquant si un champ obligatoire manque.
3. **Calcul** : fourchettes énergie/eau/carbone par combinaison ; propagation par intervalles (min/central/max) — pas de Monte Carlo tant qu'aucun calibrage n'existe.
4. **Décomposition de variance** : contribution relative modèle, usage, PUE, zone à l'amplitude finale.
5. **Assemblage** : écriture du dossier racine, calcul du `manifest.json`.
6. **Rapport de build** : liste des champs `non_determinable`, sources périmées, écarts avec le build précédent.

### 5.2 Sources prévues (à valider une à une avant intégration)

| Domaine | Source candidate | Point à vérifier |
|---|---|---|
| Énergie/tokens | ML.ENERGY, EcoLogits, publications 2026 sur l'énergie par requête | Licence, périmètre, version |
| Intensité carbone | Electricity Maps (clé gratuite non commerciale) ; à défaut table annuelle ouverte | Quotas, conditions d'usage ; la clé ne figure jamais dans le dépôt |
| Eau | Publications des fournisseurs, littérature sur le WUE ; WRI Aqueduct 4.0 (CC BY 4.0) | Distinguer prélèvement et consommation ; éviter le double comptage |
| Températures | Réanalyse ERA5 (Copernicus) via téléchargement ponctuel en CI | Conditions d'accès et d'attribution |
| Plages IP | Fichiers officiels des clouds, Cloudflare | Fréquence de mise à jour |
| Imagerie | Sentinel-2 cloudless (EOX) | CC BY-NC-SA pour 2018+ : attribution et compatibilité de licence |
| Documents E3 | Registres officiels (urbanisme, enquêtes publiques, portails d'État) | Lien sortant uniquement, pas de redistribution |

### 5.3 Règles de gestion des manques

- Donnée absente → champ `null` + `proof: "non_determinable"` + raison.
- Source obsolète (> seuil défini par source) → avertissement dans l'interface.
- Aucune interpolation ou valeur par défaut sans source citée.

## 6. Calculs

### 6.1 Énergie

`E_requête = (tokens_in × e_in + tokens_out × e_out + terme_modalité) × PUE`
exprimée en fourchette `[min, central, max]` ; `e_in`, `e_out` dépendent de la famille de modèle (taille inconnue → fourchette large). Le contexte long majore `tokens_in` ; le vibe coding cumule le contexte de chaque tour.

### 6.2 Carbone

`CO₂ = Σ_zones p(zone) × E × intensité(zone)` avec `p(zone)` pondérations issues d'indices sourcés. Sortie : fourchette pondérée et méthode `location-based` affichée.

### 6.3 Eau

`Eau = E/PUE × WUE_site + E × facteur_eau_réseau(zone)`
**Affichage : un total unique** sous forme de fourchette (décision du porteur). Les deux termes (site, électricité) restent stockés dans les JSON et décrits dans la méthodologie, sans être affichés par défaut, car l'écart entre eux est très grand selon le périmètre retenu par les sources. Mention explicite : prélèvement ou consommation.

### 6.4 Localisation (probabilités de zone)

Indices combinés, chacun avec poids et source :
1. Région déclarée par le fournisseur (endpoint régional).
2. Endpoint global / `inference_geo=global` → poids quasi nul, statut `non_determinable`.
3. Recoupement : plages IP cloud, ASN, en-tête `Cf-Ray` (point d'entrée uniquement).
4. Latence réseau (handshake) : sert à **exclure** des zones, pas à localiser.

Les poids sont des hypothèses de travail étiquetées « non calibrées » tant qu'un jeu de référence n'existe pas.

### 6.5 Statut des probabilités

Phase 1 : **scénarios et intervalles**. Phase ultérieure : distributions probabilistes, seulement après constitution d'un jeu de référence (machines contrôlées, endpoints régionaux documentés) et test de calibrage.

## 7. Application web

### 7.1 Écrans

- **Panneau gauche** : usage, longueur de contexte, famille de modèle, zones proposées avec pondérations.
- **Globe central** : 20 zones, halos proportionnels à la plausibilité, vol orchestré vers la zone choisie, rotation et zoom manuels toujours actifs.
- **Fil d'échelles** : E0 Monde · E1 Réseau · E2 Cluster · E3 Site.
- **Infographie flottante** : une seule ouverte, ancrée à la zone ; fourchettes d'énergie, CO₂, eau ; niveau de preuve ; lien vers les sources.
- **Panneau droit** : série de documents de l'échelle courante ; décomposition de variance ; bascule vers le tableau accessible.

### 7.2 Échelles

| Échelle | Question | Documents | Résolution |
|---|---|---|---|
| E0 Monde | Où se concentre le calcul ? | Parts de marché, concentration mondiale | Pays/marchés |
| E1 Réseau | De quelle électricité dispose-t-il ? | Mix, intensité, cadre politique | Zone de réseau |
| E2 Cluster | Quelles pressions locales ? | Eau, puissance annoncée, conflits | Agglomération |
| E3 Site | Que disent les dossiers ? | Permis, enquêtes, images datées | Campus |

Règle : un document n'apparaît que si sa précision correspond à l'échelle.

### 7.3 Les 10 zones de la v1

Sélection proposée (à valider) : neuf zones à documentation fiable et une zone « à risque assumé » (Chine).

| # | Zone | Rôle dans le dispositif | E0-E2 | E3 |
|---|---|---|---|---|
| 1 | Ashburn / N. Virginia | Premier marché mondial, référence États-Unis, région cloud la plus déclarée | Fort | Moyen (audiences publiques du comté) |
| 2 | Dallas–Fort Worth (ERCOT) | Réseau en forte tension, rapports publics d'ERCOT | Fort | Non (fiche « non disponible ») |
| 3 | Dublin / Naas | Cas européen de saturation du réseau | Fort | Fort (registres d'urbanisme) |
| 4 | Londres (Slough) | Contrainte réseau, données d'urbanisme ouvertes | Fort | Fort |
| 5 | Marseille | Hub méditerranéen, régime français documenté | Fort | Fort (étude d'impact, enquête publique) |
| 6 | Gironde (Gauriaguet) | Projet de grande taille, conflit d'eau local | Fort | Moyen à fort |
| 7 | Mumbai / Navi Mumbai | Hub indien, autorisations environnementales publiques | Moyen à fort | Moyen à fort |
| 8 | Singapour | Capacité allouée par l'État ; région internationale de plusieurs API | Fort | Non (fiche « non disponible ») |
| 9 | Sydney | Portail d'État complet (étude d'impact, décision) | Fort | Fort |
| 10 | Chine (Pékin / Chine du Nord) | Test des modèles chinois, **prise de risque assumée** | Estimé | Non (fiche « non disponible ») |

E3 est un palier **optionnel** : activé seulement quand une série de documents vérifiée existe (7 zones : n° 1, 3, 4, 5, 6, 7, 9). Les trois autres affichent une fiche « E3 non disponible : pourquoi », car l'opacité est elle-même un résultat de géographie.

Équilibre : Amériques 2, Europe 4, Asie 3, Océanie 1. L'hémisphère sud n'est représenté que par Sydney (limite connue).

### 7.4 Banc d'essai navigateur

- Scénarios figés et reproductibles (prompt et contexte fixes).
- Mesures : durée, tokens/s, temps avant premier token, tokens traités.
- Énergie locale **estimée** (modèle de puissance), étiquetée telle quelle.
- Comparaison CPU (WASM) / GPU (WebGPU) pour un petit modèle.
- Les poids de modèle sont hébergés ou téléchargés avec avertissement de taille.

### 7.5 Cartographie

- Globe MapLibre dès la v1 ; bascule Mercator au zoom local.
- Imagerie Sentinel-2 cloudless (attribution visible, date affichée) ; mode « imagerie externe » avec clé fournie par l'utilisateur.
- Couches natives MapLibre pour les infographies (éviter les couches personnalisées sur le globe).
- Ressources (styles, polices, tuiles) servies localement si usage hors ligne requis.

### 7.6 Chantier « modèles chinois » (zone à risque)

**Objectif :** tester la chaîne complète (modèle → zone → énergie → carbone → eau) sur des modèles chinois, en partant d'**estimations assumées**, sans prétendre à une mesure.

Trois scénarios de test :

| Scénario | Principe | Ce qui est connu |
|---|---|---|
| A. API officielle DeepSeek | Zone probable : Chine | La politique de confidentialité indique un stockage en République populaire de Chine pour ses services ; l'API relève de conditions séparées, à relire avant d'affirmer l'inférence en Chine |
| B. Qwen via Alibaba Cloud, plusieurs régions | Même modèle, régions différentes : Pékin, Singapour, Francfort, Virginie, Tokyo, Hong Kong ; l'étendue de service (globale, UE, États-Unis, Japon) se choisit à la création de l'espace de travail | Régions et étendues déclarées dans la documentation d'Alibaba Cloud ; les clés d'API sont propres à chaque région |
| C. Poids ouverts hébergés ailleurs | Le fournisseur d'accueil, pas le concepteur du modèle, détermine le lieu | Cas à documenter région par région |

Intérêt pédagogique du scénario B : **un même modèle, plusieurs régions**, donc un effet de région isolé du choix de modèle. C'est le meilleur test de la chaîne zone → intensité carbone.

Estimation de l'énergie : les études publiées donnent des ordres de grandeur très contrastés (par exemple environ 29 Wh pour une requête moyenne sur DeepSeek-R1, contre environ 1,2 Wh pour GPT-4o, selon une étude de 2025 ; Qwen 2.5 7B à 21-25 % de l'énergie de GPT-4o). Ces valeurs dépendent du modèle de raisonnement, de la longueur de sortie et du matériel supposé : elles servent de bornes, pas de références.

Règles propres à cette zone :
- Preuve affichée : `modelise` ou `declare` ; jamais `mesure`.
- Intensité carbone de la Chine : source à vérifier avant intégration (aucune valeur par défaut tant qu'elle n'est pas sourcée).
- E3 non disponible ; E0-E2 fondés sur des sources agrégées.
- Mention visible « zone estimée, fiabilité réduite » sur l'infographie.
- Aucun jugement politique : le dispositif décrit des conditions d'hébergement déclarées.

## 8. Contraintes de déploiement (postes à faibles droits)

- Application web statique : aucun droit d'installation requis.
- Application en ligne uniquement : aucun exécutable local, aucune mesure matérielle native.
- Test préalable avec le référent numérique : système (Windows 10/11), navigateur, WebGPU disponible, règles de liste blanche, accès réseau aux poids de modèle.
- En-têtes COOP/COEP nécessaires à certains modes WebAssembly : vérifier la faisabilité sur GitLab Pages avant de les imposer.

## 9. Intégration continue (GitLab CI)

1. `lint` + `tests` (builder et web).
2. `build-data` (planifié, hebdomadaire ou mensuel) : exécute le builder, publie les JSON en artefact.
3. `build-web` : compile l'application avec les données.
4. `pages` : déploie sur GitLab Pages.
5. Contrôles : schémas valides, aucun secret dans le dépôt (`.env.example` seulement), taille des artefacts, liens de sources vivants.

Règle de sécurité : les clés d'API ne sont jamais committées ; elles vivent en variables CI masquées côté builder uniquement.

## 10. Accessibilité et pédagogie

- Tableau HTML équivalent pour chaque vue cartographique.
- Navigation clavier complète ; focus visibles ; contrastes testés ; préférence « réduire les animations ».
- Trois niveaux de lecture : chiffre avec fourchette → hypothèses → exploration de scénarios.
- Fiches d'activité (secondaire) : comparer deux zones, lire une fourchette, distinguer preuve / indice / déclaration, discuter la causalité.
- Style visuel sobre : l'effet visuel ne doit jamais suggérer une précision que les données n'ont pas.

## 11. Licences

| Élément | Licence proposée | À trancher |
|---|---|---|
| Code | MIT | Décidé |
| Ressources pédagogiques | CC BY-SA | — |
| Données dérivées | Selon la source (attributions dans `manifest.json`) | Compatibilité avec Sentinel-2 cloudless 2018+ (CC BY-NC-SA) |

## 12. Tests et qualité

- **Unitaires** : formules, propagation d'incertitude, règles de preuve.
- **Propriétés** : monotonie (plus de tokens → plus d'énergie), fourchettes cohérentes (min ≤ central ≤ max).
- **Données** : validation de schéma, détection de dérive entre builds.
- **E2E** : parcours complet usage → zone → globe → E3 ; navigation clavier.
- **Calibrage (ultérieur)** : comparaison à des cas de vérité connue (machines contrôlées, endpoints régionaux documentés).

## 13. Feuille de route

| Phase | Contenu | Livrables | Critère de sortie |
|---|---|---|---|
| 0 | Cadrage : test des postes (navigateur, WebGPU), création du dépôt forge, licence MIT | Grille de test, dépôt initial | Contraintes de postes connues |
| 1 | Schémas et builder minimal sur 3 zones (Ashburn, Dublin, Chine) : énergie, carbone, eau (total unique) | `schemas/`, build reproductible | Build vert en CI, aucun champ sans provenance |
| 2 | Calculateur client, panneau de paramètres, tableau accessible (sans globe) | Application statique v0 | Parcours usage → fourchettes accessible au clavier |
| 3 | Globe MapLibre, vols orchestrés, échelles E0-E2 sur les 10 zones | Application v0.5 | Zoom guidé et manuel opérationnels |
| 4 | Complétion des 10 zones, décomposition de variance, sources datées | `zones.json`, `grid.json`, `water.json` | 10 zones documentées |
| 5 | Chantier modèles chinois (scénarios A, B, C) | `scenarios/cn-*.json`, fiche méthodologique | Effet de région visible sur le même modèle (scénario B) |
| 6 | E3 sur 7 zones, fiches « non disponible » sur 3 | Séries de documents vérifiées | Chaque lien daté et vérifié |
| 7 | Contexte climatique et hydrique | `context/*.json` | Mention « contexte ≠ effet » présente |
| 8 | Banc d'essai navigateur | Scénarios figés | Résultats reproductibles sur deux postes |
| 9 | Accessibilité, documentation, test en classe | Rapport de test, guide enseignant | Audit d'accessibilité passé |
| Ultérieur | Calibrage sur cas de vérité connue, distributions probabilistes, élargissement à d'autres zones | — | Jeu de référence constitué |

## 14. Risques

| Risque | Effet | Parade |
|---|---|---|
| Opacité des fournisseurs (modèle, lieu) | Fourchettes très larges | Afficher et expliquer ; décomposition de variance |
| Divergence des estimations publiées (facteurs de 4 à 20) | Biais hérité | Fourchettes multi-sources, périmètre affiché |
| Licence de l'imagerie | Blocage de redistribution | Sentinel-2 cloudless en usage éducatif + mode imagerie externe |
| Quotas et conditions des API | Données périmées | Précalcul en CI, tables datées |
| Postes verrouillés (WebGPU, cache) | Banc d'essai indisponible | Données précalculées et mode tableau |
| Lecture causale par les élèves | Contresens pédagogique | Formulations contrôlées, ordres de grandeur, fiches d'activité |
| Biais géographique de l'E3 (Europe, Australie) | Image déformée du monde | Fiches « non disponible » expliquées |
| Données personnelles de mineurs | Non-conformité | Aucune IP ni donnée collectée ; traitement local |
| Zone Chine : données peu vérifiables | Fiabilité réduite, mauvaise lecture | Preuve limitée à `modelise`/`declare`, mention visible, aucune valeur par défaut |
| Un seul total d'eau affiché | Masque l'écart entre les périmètres de calcul | Détail conservé dans les JSON et la méthodologie |
| Représentation limitée de l'hémisphère sud (1 zone sur 10) | Image déformée du monde | Limite affichée ; extension prévue après la v1 |

## 15. Décisions

**Prises (12/12/2026) :**
- Licence MIT ; eau affichée en total unique ; globe MapLibre dès la v1 ; pas d'exécutable local, application en ligne ; 10 zones avec une zone Chine à risque assumé, fondée sur des estimations.
- **Zones v1 / v1.1** : conserver les 10 zones actuelles (dont Dallas et Singapour) pour la v1 ; ajouter **Seine-Saint-Denis** et **Wallonie** en **v1.1 (12 zones)**.
- **Intensité carbone Chine (Phase 5)** : utiliser **Ember Yearly Electricity Data (CC-BY-4.0, moyenne nationale Chine)** avec preuve `modelise` (extrapolation nationale → Chine du Nord) en attendant une source provinciale dédiée.
- **Modèles chinois** : conserver les scénarios A, B, C et ajouter **Qwen 2.5 72B** et **DeepSeek-V3** en complément.
- **Vérification des liens E3 (Phase 6)** : script CI automatique de contrôle HTTP (`check-e3-links`) sur les 7 registres officiels.
- **COOP/COEP sur GitLab Pages** : tester `coi-serviceworker` pour activer l'isolation cross-origin (multi-thread WASM) avec repli gracieux.

**Restant à trancher :** aucune décision bloquante pour la v1.
