# Delambre

> **Estimer, situer et contextualiser l'empreinte matérielle de l'inférence IA — sans boîte noire ni fausse précision.**

- **Application en ligne (GitLab Pages)** : https://duvalalan.forge.apps.education.fr/projet-delambre/
- **Présentation du sujet et du projet pédagogique (diaporama)** : [Consulter la présentation du projet pédagogique](https://nuage02.apps.education.fr/index.php/s/dpWjCmiGXDHggHN)

---

## À propos du projet

**Delambre** est une application web éducative, statique et *local-first* conçue pour l'enseignement (lycée / supérieur). Elle estime, sous forme de **fourchettes sourcées**, l'énergie (Wh / kWh), les émissions de CO₂ (*location-based*) et la consommation/prélèvement d'eau (mL / L) associés à l'inférence distante d'un usage de l'IA. Elle situe cette inférence dans des zones géographiques plausibles et la replace dans des contextes territoriaux à plusieurs échelles.

Delambre **ne prétend ni mesurer ce qu'il ne peut pas mesurer, ni attribuer à un usage individuel un effet climatique ou hydrique local**.

---

## Principes directeurs

1. **Pas de simulation factice** : toute donnée absente est `null` et marquée `non_determinable` avec une raison explicite. Aucune valeur de repli silencieuse.
2. **Niveau de preuve explicite** : chaque donnée porte un badge texte + icône (`Mesuré`, `Déclaré`, `Rapporté`, `Modélisé`, `Contexte`, `Non déterminable`).
3. **Fourchettes, jamais de valeur unique** : notation française à 2 chiffres significatifs (`min – max · central`) et rappel systématique du périmètre exclu (fabrication du matériel, entraînement, transport réseau, terminal, comptabilité *market-based*).
4. **Pas d'attribution causale individuelle** : les indicateurs climatiques et hydriques portent la mention explicite **« Contexte ≠ effet »**.
5. **Statique et local-first** : aucun serveur applicatif, aucune collecte de données personnelles, aucune adresse IP d'élève stockée ou transmise.
6. **Sources datées et vérifiées** : chaque valeur référence une source datée avec licence dans `manifest.json` (empreintes SHA-256).
7. **Accessibilité (RGAA / WCAG 2.1 AA)** : alternative tabulaire complète de toute visualisation, navigation clavier intégrale, palette adaptée aux daltoniens (Okabe-Ito + motifs SVG), option « Réduire les animations ».

---

## Fonctionnalités de l'application

### 1. Calculateur d'ordres de grandeur et catalogue 2026
- **5 usages** : requête texte type, OCR + RAG sur dossier, analyse de texte long, génération d'image (précalculée en v1), *vibe coding* (session 10 tours avec cumul de contexte) + multiplicateur de longueur de contexte (`×1` à `×4`).
- **16 modèles frontières et ouverts (2025–2026)** :
  - **Modèles américains** : OpenAI **Sol / o3** (raisonnement profond), **Terra / GPT-5** (standard), **Luna** (rapide) ; Google **Gemini (Flash / Pro)** ; Anthropic **Claude Sonnet / Fable** et **Claude Mythos / Opus** ; xAI **Grok 4** ; Meta **Llama 4 (Scout / Maverick MoE)**.
  - **Modèle européen** : **Mistral Large 4** (MoE ~1T / 50B actifs, poids ouverts).
  - **Modèles chinois frontières** : **DeepSeek-R1 / V4** (raisonnement MoE), **DeepSeek-V3 / V4** (généraliste MoE), **Qwen 3 235B-A22B** et **Qwen 3 30B-A3B** (Alibaba Cloud multi-régions), **Kimi K2** (Moonshot AI, 1T MoE agentique), **GLM-5** (Zhipu AI, 744B MoE, MIT).
  - **Référence légère** : petit modèle ouvert 7B–8B.
- **Pondérations de zones** : bascule entre **Pondération sourcée** (lecture seule, étiquetée *non calibrée*) et **Scénario manuel** (curseurs auto-normalisés à 100 % avec barre empilée).
- **Graphiques SVG accessibles** : barres de fourchettes à axe logarithmique, décomposition de variance empilée (*« Ce qui domine l'incertitude »*) et comparaison multi-zones (2 à 3 zones sur la même échelle).

### 2. Globe 3D MapLibre et lecture multiscalaire (E0 → E3)
- **Globe 3D interactif** (MapLibre GL JS) avec bascule automatique en projection Mercator aux zooms locaux (E2/E3), fond Sentinel-2 cloudless © EOX (option d'imagerie externe), marqueurs permanents accessibles au clavier et fiche flottante ancrée par trait de rappel (avec bouton *Épingler*).
- **10 zones documentées en v1** *(ajout de la Seine-Saint-Denis et de la Wallonie planifié en v1.1)* : Ashburn, Dallas–Fort Worth, Dublin, Londres (Slough), Marseille, Gironde (Gauriaguet), Mumbai, Singapour, Sydney et Chine (Pékin / Chine du Nord).
- **4 échelles complémentaires** :
  - **E0 Monde** : rang mondial, part de capacité cloud estimée, rôle dans les câbles sous-marins et dynamique géopolitique.
  - **E1 Réseau** : barre empilée du mix électrique de la zone, opérateur réseau, saturation/moratoires et cadre réglementaire.
  - **E2 Cluster** : puissance installée/annoncée (MW), densité de sites, refroidissement dominant et conflits locaux.
  - **E3 Site** : dossiers administratifs (permis, ICPE, EIAR, MRAe, EIS) sur 7 zones ; palier verrouillé et fiche *« E3 non disponible : pourquoi »* sur 3 zones (Dallas, Singapour, Chine).

### 3. Contexte territorial et analyse paysagère interactive
- **Climat et eau** : normales thermiques ERA5 1991–2020 (courbe + bande de normale) et jauge discrète de stress hydrique WRI Aqueduct 4.0 (5 catégories), toujours accompagnés de la pastille dépliable *« Contexte ≠ effet »*.
- **Visionneuse d'analyse paysagère** : photographies réelles libres (Wikimedia Commons) pour les sites disposant d'une source locale vérifiée (Ashburn, Dallas, Londres/Slough, Marseille), avec **repères interactifs à débloquer par les élèves** (groupes froid, énergie, emprise foncière, sécurité, insertion territoriale), pistes d'observation, calques masquables et tableau accessible équivalent. Statut *« Photo locale non disponible »* explicite pour les 6 autres zones.

### 4. Scénarios comparatifs, banc d'essai et export local
- **Tableau accessible** : alternative tabulaire complète des 10 zones.
- **Chantier modèles chinois (Scénarios A, B, C)** : isole l'effet de région (même modèle Qwen 3 sur Singapour, Virginie, Pékin, Marseille), l'effet de taille active et le surcoût du raisonnement.
- **Banc d'essai navigateur** : scénarios figés locaux sans installation (détection WebGPU, `coi-serviceworker` pour COOP/COEP sur GitLab Pages) avec énergie locale explicitement étiquetée comme estimée.
- **Persistance locale** : enregistrement IndexedDB et export JSON de la session.
- **Affichage universel multi-écrans** : échelle fluide (`clamp` largeur × hauteur), sélecteur de densité (*Compact*, *Standard*, *Confort*, *Projection classe TNI*), panneaux latéraux repliables avec mémorisation locale, *container queries* par composant, cadrage automatique du globe et matrice de tests visuels Playwright sur 8 formats (`npm --prefix web run test:e2e`).

---

## Architecture du dépôt

```text
projet-delambre/
├─ docs/               # Documentation (ARCHITECTURE, METHODOLOGIE, SOURCES, ACCESSIBILITE)
├─ schemas/            # 11 schémas JSON Schema Draft 2020-12 (source de vérité)
├─ data-raw/           # Manifeste des sources datées et licences
├─ builder/            # Constructeur Python (collecte, calcul par intervalles, validation, liens E3)
├─ web/                # Application statique TypeScript + React + Vite + Zustand + Zod + MapLibre
│  └─ public/data/     # 58 fichiers JSON versionnés et validés (dont manifest.json + SHA-256)
└─ .gitlab-ci.yml      # Pipeline CI/CD (lint, tests, build-data, check-e3-links, build-web, pages)
```

---

## Développement en local

### 1. Régénérer et tester la base de données (`builder/`)
```powershell
$env:PYTHONPATH = 'builder'
pytest builder/tests -v
python -m delambre_builder.build --out web/public/data --report build_report.json
```

### 2. Lancer et tester l'application web (`web/`)
```powershell
cd web
npm install
npm test
npm run dev
```
Ouvrez ensuite `http://localhost:5173` (ou `npm run build && npm run preview` sur `http://localhost:4173`).

---

## Documentation détaillée

- [Architecture](docs/ARCHITECTURE.md)
- [Méthodologie de calcul](docs/METHODOLOGIE.md)
- [Sources et licences](docs/SOURCES.md)
- [Accessibilité](docs/ACCESSIBILITE.md)

## Licences

- **Code source** : licence MIT (voir [LICENSE](LICENSE))
- **Ressources pédagogiques** : CC BY-SA 4.0
- **Données dérivées et médias** : selon chaque source (attributions et dates recensées dans `web/public/data/manifest.json`)
