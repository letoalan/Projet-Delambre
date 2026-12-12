# Contribuer à Delambre

Merci pour votre intérêt pour Delambre.

## Règles impératives

1. **Aucune donnée sans provenance** : toute nouvelle valeur doit référencer une source datée avec licence dans `data-raw/sources_manifest.json`.
2. **Aucune valeur de repli silencieuse** : si une donnée manque ou n'est pas encore vérifiée, utilisez `null` avec `proof: "non_determinable"` et un champ `reason`.
3. **Aucun secret dans le dépôt** : les clés d'API (ex. Electricity Maps) ne doivent jamais être committées ; utilisez les variables d'environnement (voir `.env.example`).
4. **Accessibilité obligatoire** : toute visualisation doit disposer d'une alternative tabulaire accessible au clavier.

## Vérifications avant proposition

```bash
# Côté builder
cd builder && pytest

# Côté web
cd web && npm test && npm run build
```
