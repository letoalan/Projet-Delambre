# Accessibilité (RGAA / WCAG 2.1 AA)

Delambre est conçu pour être utilisable en classe sur des postes hétérogènes et par tous les élèves.

## Engagements implémentés

1. **Alternative tabulaire complète** : toute information représentée sur le globe MapLibre (zones, pondérations, fourchettes énergie/CO₂/eau, niveau de preuve, disponibilité E3) est accessible dans un tableau HTML sémantique (`<table>`, `<thead>`, `<th scope="col|row">`, `<caption>`).
2. **Navigation clavier complète** : lien d'évitement (« Aller au contenu principal »), ordre de tabulation logique, focus visible (`:focus-visible`), sélection des zones et des échelles E0–E3 au clavier.
3. **Information jamais portée par la couleur seule** : les niveaux de preuve et les états (`non_determinable`, `zone estimée`) utilisent systématiquement un libellé textuel et un motif/badge distinct.
4. **Animations désactivables** : respect de `@media (prefers-reduced-motion: reduce)` et bouton explicite « Réduire les animations » dans la barre supérieure (désactive les vols animés du globe au profit d'un saut direct).
5. **Contrastes** : palette sobre à haut contraste (≥ 4,5:1 pour le texte courant, ≥ 3:1 pour les éléments graphiques et contrôles).
6. **Zones dynamiques annoncées** : `aria-live="polite"` pour la mise à jour des fourchettes et des changements d'échelle.
