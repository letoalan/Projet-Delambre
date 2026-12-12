# Delambre

> Delambre estime, sous forme de fourchettes sourcées, l'énergie, les émissions de CO₂ et l'eau de l'inférence distante associée à un usage de l'IA, la situe dans des zones géographiques plausibles et la replace dans des contextes territoriaux par échelle. Il ne prétend ni mesurer ce qu'il ne peut pas mesurer, ni attribuer à un usage individuel un effet local.

## Principes directeurs

1. **Pas de simulation factice** : toute valeur absente est `null` et marquée `non_determinable`. Aucune valeur de repli silencieuse.
2. **Niveau de preuve explicite** : `mesure`, `declare`, `modelise`, `contexte`, `rapporte`, `non_determinable`.
3. **Fourchettes, jamais de valeur unique** : `[min, central, max]` avec périmètre affiché (exclus : fabrication du matériel, entraînement, réseau, terminal).
4. **Pas d'attribution causale individuelle** : ordres de grandeur et contexte territorial, jamais de causalité locale attribuée à une requête.
5. **Statique et local-first** : aucun serveur applicatif, aucune collecte de données personnelles, aucune IP d'élève stockée ni utilisée.
6. **Sources datées** : chaque valeur porte source, date de collecte et licence.
7. **Accessibilité** : alternative tabulaire complète, navigation clavier, information jamais portée par la couleur seule, respect de `prefers-reduced-motion`.

## Architecture

```text
delambre/
├─ docs/               # Documentation (architecture, méthodologie, sources, accessibilité)
├─ schemas/            # JSON Schema (source de vérité)
├─ builder/            # Constructeur Python (collecte, validation, précalcul, manifest)
├─ data-raw/           # Snapshots bruts datés et manifest des sources
├─ web/                # Application statique TypeScript + Vite + MapLibre GL JS
│  └─ public/data/     # Données JSON générées par le builder
├─ tests/e2e/          # Tests de bout en bout
└─ .gitlab-ci.yml      # Intégration continue et déploiement GitLab Pages
```

## Démarrage rapide

### 1. Constructeur Python (`builder/`)

```bash
cd builder
python -m venv .venv
# Windows PowerShell : .venv\Scripts\Activate.ps1
# Linux/macOS : source .venv/bin/activate
pip install -e ".[dev]"
pytest
python -m delambre_builder.build --out ../web/public/data
```

### 2. Application web (`web/`)

```bash
cd web
npm install
npm test
npm run dev
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Méthodologie](docs/METHODOLOGIE.md)
- [Sources](docs/SOURCES.md)
- [Accessibilité](docs/ACCESSIBILITE.md)

## Licences

- **Code** : MIT (voir [LICENSE](LICENSE))
- **Ressources pédagogiques** : CC BY-SA 4.0
- **Données dérivées** : selon les sources (voir `web/public/data/manifest.json`)
