# interface.md — Instructions d'amélioration de l'interface Delambre

Version 0.1 · 12 décembre 2026 · Base : capture d'écran de la vue E3 — Singapour (build v0.1.0)

Priorités : **P0** bloquant (cohérence avec le cahier des charges), **P1** important, **P2** confort.
Chaque instruction a un critère d'acceptation testable.

---

## 0. Constats sur la capture

| Constat | Gravité |
|---|---|
| Aucune information flottante sur la carte : un point isolé sans nom, sans trait de rappel ni fiche | P0 |
| Aucun graphique : fourchettes, variance, pondérations, températures sont uniquement en texte | P0 |
| Faux précision : « 976.27 Wh », « 4420.96 mL », séparateur décimal en point | P0 |
| Texte dupliqué dans l'encadré orange : « Contexte ≠ effet : Contexte ≠ effet : » | P0 |
| Palier E3 actif alors qu'il est « non disponible » pour Singapour | P1 |
| Pondérations de zones : un seul curseur non nul (25 %) alors que le total affiché est « 100 % normalisé » | P1 |
| Panneau gauche trop long : la liste des zones est coupée, nom de modèle tronqué | P1 |
| Attribution, date et échelle de l'imagerie non visibles dans la capture | P1 |
| Texte courant d'environ 11-12 px, faible hiérarchie dans le panneau droit | P1 |
| « Scénarios Chine (A/B/C) » en navigation principale : trop spécifique | P2 |

---

## 1. Informations flottantes

### 1.1 Fiche flottante ancrée (P0)

**Instruction.** Chaque zone sélectionnée affiche une seule fiche flottante, reliée au marqueur par un trait de rappel.

Contenu minimal, dans cet ordre :
1. Nom de la zone et échelle (« Singapour · E2 Cluster »).
2. Trois barres de fourchette (énergie, CO₂, eau total), voir §2.1.
3. Badge de preuve : `mesuré` / `déclaré` / `modélisé` / `contexte` / `non déterminable` (icône + texte, jamais la couleur seule).
4. Ligne « Zone : probable (xx %) — source · date ».
5. Bouton « Sources » (ouvre le détail) et bouton « Épingler ».

Règles :
- Une seule fiche ouverte à la fois ; la fiche épinglée reste en second plan, réduite.
- Placement automatique : évite le panneau droit, la barre de KPI et les contrôles de zoom (détection de collision, repli côté opposé).
- Le marqueur porte un libellé permanent (nom de la zone) et un état (sélectionné, candidat, non déterminable).
- Sur écran étroit : fiche en volet inférieur (bottom sheet).
- Clavier : le marqueur est focalisable, `Entrée` ouvre, `Échap` ferme, la fiche est annoncée par une région `aria-live="polite"`.
- « Réduire les animations » désactive le vol et les transitions de la fiche.

**Acceptation.** Un clic ou un focus sur un marqueur ouvre une fiche reliée par un trait ; deux marqueurs ne peuvent pas ouvrir deux fiches simultanément sans épinglage ; la fiche ne recouvre jamais un panneau.

### 1.2 Palier non disponible (P1)

**Instruction.** Si E3 n'est pas disponible pour la zone :
- le bouton E3 est affiché verrouillé (icône cadenas) avec la raison en infobulle ;
- la vue reste à E2 (ou affiche E3 en lecture seule), jamais « actif » sur un palier vide ;
- la fiche « E3 non disponible : pourquoi » devient une **carte flottante ancrée au marqueur**, pas seulement un bloc du panneau droit.

**Acceptation.** Pour Dallas, Singapour et la Chine, E3 apparaît verrouillé avec la raison ; aucune vue ne présente un palier actif sans données.

### 1.3 Avertissement « Contexte ≠ effet » (P0)

**Instruction.**
- Corriger la duplication du libellé (le gras « Contexte ≠ effet » ne se répète pas dans le corps).
- Remplacer le grand bloc orange par une pastille permanente « Contexte ≠ effet » dans l'en-tête de la section, dépliable au clic ou au focus.
- Texte du dépliant : « Ces indicateurs décrivent le territoire d'accueil. Une requête individuelle ne peut pas être présentée comme la cause d'un phénomène climatique ou hydrique local. »

**Acceptation.** Le message apparaît une seule fois, reste lisible (contraste ≥ 4,5:1), et n'occupe plus qu'une ligne repliée.

### 1.4 Repères cartographiques (P1)

- Afficher en permanence : attribution (« Sentinel-2 cloudless © EOX, CC BY-NC-SA » ou source réelle), date de l'image, échelle graphique, indicateur du nord.
- Si la source d'image affichée n'est pas celle prévue au plan (CC BY-NC-SA), la déclarer ou la remplacer : la résolution visible sur la capture semble plus fine que celle d'un fond Sentinel-2 à 10 m.
- Décaler les boutons de zoom pour qu'ils ne touchent pas le bord du panneau droit.

**Acceptation.** Les quatre repères sont visibles à tout niveau de zoom ; un test automatisé échoue si l'attribution est masquée.

---

## 2. Graphiques

Bibliothèque : D3 ou Observable Plot, rendus en SVG. Tout graphique a :
- un `<title>` et un `<desc>` ;
- un tableau équivalent (bouton « Tableau accessible ») ;
- un encodage de la preuve par motif ou icône, pas seulement par couleur ;
- une palette adaptée aux daltoniens.

### 2.1 Barres de fourchette — barre de KPI et fiche flottante (P0)

**Instruction.** Remplacer le texte « 23.80 – 976.27 Wh (central : 172.78) » par une barre de fourchette :
- axe logarithmique (les fourchettes couvrent plus d'un ordre de grandeur) ;
- segment min–max, repère du central, graduations lisibles ;
- valeur affichée à deux chiffres significatifs, en notation française : « 24 – 980 Wh · central 170 Wh » ;
- conversion d'unité automatique (mL → L au-delà de 1 000, Wh → kWh) ;
- badge de preuve à côté de chaque barre.

**Acceptation.** Aucune valeur n'affiche plus de trois chiffres significatifs ; le séparateur décimal est la virgule ; les trois barres partagent la même hauteur et un alignement vertical.

### 2.2 Décomposition de la variance (P0)

**Instruction.** Une barre horizontale empilée « Ce qui domine l'incertitude » : modèle, zone, PUE/WUE, usage, contexte. Chaque segment affiche son pourcentage ; un clic filtre la fiche sur ce facteur.

**Acceptation.** La somme des segments fait 100 % ; l'infobulle explique chaque facteur en une phrase.

### 2.3 Pondérations de zones (P1)

**Instruction.**
- Distinguer deux modes : « Pondération sourcée » (valeurs issues des indices, lecture seule) et « Scénario manuel » (curseurs libres, étiquetés comme hypothèse).
- Afficher la répartition en barre unique empilée, avec un segment hachuré « non déterminable ».
- Garder le badge « non calibrées » tant qu'aucun jeu de référence n'existe.
- Les curseurs normalisent automatiquement : modifier l'un recalcule les autres, avec la somme visible à 100 %.

**Acceptation.** Le total affiché est toujours égal à la somme visible ; le mode « scénario manuel » ne peut pas être confondu avec les valeurs sourcées.

### 2.4 Températures et stress hydrique (P1)

**Instruction.** Dans « Contexte territorial » :
- courbe de température annuelle sur 1991-2020 avec bande de normale et marquage de la tendance ;
- jauge discrète du stress hydrique (catégories, pas de pourcentage inventé) ;
- chaque graphique porte « Contexte — indicateur de territoire » et la date de la donnée.

**Acceptation.** Les valeurs textuelles actuelles (min, central, max) sont remplacées par un graphique avec tableau équivalent.

### 2.5 Comparaison de zones (P2)

**Instruction.** Un graphique en petits multiples permet de comparer deux ou trois zones sur le même scénario : barres de fourchette alignées, même échelle logarithmique.

**Acceptation.** Changer de zone met à jour les barres sans modifier l'échelle ; une zone « estimée » (Chine) est visuellement distincte.

### 2.6 Frise des documents (P2)

**Instruction.** À l'échelle E3 quand des documents existent : frise datée des pièces (permis, enquêtes, images) avec filtre par type de preuve.

---

## 3. Mise en page, typographie, accessibilité

- **Typographie (P1)** : corps ≥ 14 px, titres de section ≥ 16 px, interlignage ≥ 1,4 ; hiérarchie claire entre titre, valeur, légende.
- **Contraste (P1)** : texte ≥ 4,5:1, éléments d'interface ≥ 3:1 ; vérifier les gris sur fond sombre.
- **Panneau gauche (P1)** : sections repliables (Usage, Contexte, Modèle, Zones) ; le nom du modèle s'affiche en entier (infobulle si long) ; la liste des zones devient une liste défilante indépendante.
- **Barre de KPI (P1)** : conserver les trois indicateurs et le bloc Build & sources ; ajouter un état « en cours de calcul » et un état « donnée absente » (jamais une valeur par défaut).
- **Navigation principale (P2)** : regrouper « Scénarios Chine » et « Banc d'essai » sous un menu « Scénarios » ; le chantier Chine reste un sous-ensemble.
- **Sélecteur d'échelles (P1)** : remplacer la grille 2×2 par un fil vertical ou horizontal ordonné E0 → E3 avec états (courant, disponible, verrouillé).
- **Clavier et lecteurs d'écran (P0)** : ordre de tabulation logique panneau gauche → carte → panneau droit ; tous les graphiques ont leur tableau.
- **Animations (P1)** : durées courtes, désactivables ; aucune animation clignotante.
- **Style (P2)** : sobriété conservée ; les effets visuels ne doivent jamais suggérer une précision que les données n'ont pas.

---

## 4. Contenu et formulation

- Utiliser « fourchette » ou « estimation » dans toutes les infobulles, jamais « résultat » seul.
- Les libellés de preuve sont fixes et identiques dans l'interface, la fiche et l'export.
- Éviter toute phrase causale (« votre requête provoque… ») ; privilégier « ordre de grandeur » et « selon le dossier du site ».
- Pour la zone Chine : mention visible « zone estimée, fiabilité réduite » dans la fiche, la barre de KPI et l'export.

---

## 5. Ordre de réalisation

1. P0 : fiche flottante ancrée (§1.1), barres de fourchette (§2.1), décomposition de variance (§2.2), correction du texte dupliqué et de l'avertissement (§1.3), format des nombres.
2. P1 : verrouillage des paliers (§1.2), repères cartographiques (§1.4), pondérations de zones (§2.3), températures et stress hydrique (§2.4), typographie, panneau gauche, sélecteur d'échelles.
3. P2 : comparaison de zones (§2.5), frise des documents (§2.6), regroupement des scénarios, finitions.

## 6. Tests d'acceptation transversaux

- Parcours clavier complet sans souris, sans piège de focus.
- Chaque graphique a un tableau équivalent ; les deux affichent les mêmes valeurs.
- Aucun nombre ne dépasse trois chiffres significatifs ; séparateur décimal français.
- Aucune valeur par défaut affichée pour une donnée absente.
- Captures de comparaison automatiques sur 4 largeurs d'écran (1280, 1024, 768, 390 px).
