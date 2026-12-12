# Méthodologie de calcul

## 1. Périmètre

Delambre estime uniquement **l'inférence distante** :
- **Inclus** : énergie des accélérateurs (GPU/TPU) et du serveur d'inférence, surcoût d'infrastructure du centre de données (PUE), émissions de CO₂ `location-based`, eau sur site (WUE) et eau associée à la production d'électricité.
- **Exclus (affichés systématiquement)** : fabrication du matériel (ACV amont), entraînement des modèles, transport réseau, terminal de l'utilisateur.

## 2. Objet « mesure » et niveaux de preuve

Toute valeur numérique est portée par un objet `Measure` contenant `[min, central, max]`, `unit`, `proof`, `method`, `sources`, `scope` et `notes`.

Si une donnée est absente ou non encore validée, elle vaut `null` avec `proof: "non_determinable"` et un champ `reason` explicite. Aucune valeur de repli silencieuse n'est autorisée.

Niveaux de preuve :
- `mesure` : mesure directe documentée.
- `declare` : valeur déclarée par un fournisseur ou un opérateur.
- `modelise` : estimation issue d'un modèle ou d'une formule sourcée.
- `contexte` : indicateur territorial de contexte (température, stress hydrique) — **jamais une attribution d'effet local**.
- `rapporte` : valeur rapportée par une source secondaire vérifiée.
- `non_determinable` : donnée manquante ou périmètre non résolu.

## 3. Formules

### Énergie

$$E_{\text{requête}} = (tokens_{\text{in}} \cdot e_{\text{in}} + tokens_{\text{out}} \cdot e_{\text{out}} + \text{terme\_modalité}) \times \text{PUE}$$

Propagation par intervalles `[min, central, max]`. En mode *vibe coding* (multi-tours), le contexte cumulé majore `tokens_in`.

### Carbone (`location-based`)

$$\text{CO}_2 = \sum_{\text{zones}} p(\text{zone}) \times E \times \text{intensité}(\text{zone})$$

Si une zone pondérée a une intensité `non_determinable`, le résultat agrégé signale explicitement la part non déterminable au lieu d'inventer une valeur par défaut.

### Eau (affichage en total unique)

$$\text{Eau} = \frac{E}{\text{PUE}} \times \text{WUE}_{\text{site}} + E \times \text{facteur\_eau\_réseau}(\text{zone})$$

L'interface affiche un **total unique** sous forme de fourchette (décision du 12/12/2026). Les deux composantes (site et électricité) restent stockées dans les fichiers JSON et documentées ici, car leur écart dépend fortement du périmètre (prélèvement vs consommation).

## 4. Décomposition de variance

La contribution relative de chaque facteur (modèle, usage, PUE, intensité carbone de la zone) à l'amplitude `[min, max]` est calculée par analyse de sensibilité univariée (variation d'un paramètre entre ses bornes `min` et `max` à autres paramètres fixés à `central`, puis normalisation en parts relatives).

## 5. Zone Chine (risque assumé)

Les scénarios A (DeepSeek API), B (Qwen multi-régions via Alibaba Cloud) et C (poids ouverts hébergés hors Chine) suivent des règles strictes :
- Niveau de preuve plafonné à `modelise` ou `declare` (jamais `mesure`).
- Intensité carbone de la Chine maintenue à `non_determinable` tant que la source n'est pas validée en Phase 5.
- Mention visible « zone estimée, fiabilité réduite ».
- E3 non disponible avec fiche explicative.
