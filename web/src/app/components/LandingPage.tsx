import React, { useState } from "react";
import type { Zone } from "../../core/schemas";

interface Props {
  zones: Zone[];
  onLaunchGlobe: () => void;
  onOpenCaseStudies: (zoneId?: string | null) => void;
  onOpenMethodology: () => void;
}

interface Hotspot {
  num: number;
  xPct: number;
  yPct: number;
  title: string;
  tag: string;
  summary: string;
  classroomTip: string;
}

const INTERFACE_HOTSPOTS: Hotspot[] = [
  {
    num: 1,
    xPct: 33,
    yPct: 11,
    title: "Bandeau des fourchettes globales",
    tag: "Énergie · CO₂ · Eau",
    summary:
      "Affiche en temps réel l'ordre de grandeur pondéré d'une requête (min – max · central) avec son badge de preuve. Jamais un chiffre unique trompeur.",
    classroomTip: "En classe : faire lire l'amplitude entre le minimum et le maximum avant la valeur centrale.",
  },
  {
    num: 2,
    xPct: 8,
    yPct: 47,
    title: "Paramètres de la requête & pondération",
    tag: "Usages · 16 modèles · Zones",
    summary:
      "Permet de choisir l'usage (texte, PDF/RAG, image, vibe coding), la longueur de contexte, la famille de modèle (américain, européen, chinois) et la pondération géographique (sourcée ou scénario manuel).",
    classroomTip: "En classe : comparer le même modèle sur 100 % France vs 100 % Texas ou Inde.",
  },
  {
    num: 3,
    xPct: 46,
    yPct: 57,
    title: "Globe 3D interactif & 10 pôles mondiaux",
    tag: "E0 Monde → E3 Site",
    summary:
      "Situe les 10 grands pôles de centres de données sur un globe interactif (4 fonds de carte au choix) avec bascule automatique en carte locale aux échelles E2 et E3.",
    classroomTip: "En classe : suivre le voyage d'une requête de l'écran de l'élève jusqu'au cluster.",
  },
  {
    num: 4,
    xPct: 72,
    yPct: 60,
    title: "Fiche flottante ancrée & accès Étude de cas",
    tag: "Comparaison & 2 × A3",
    summary:
      "Reliée au marqueur actif, elle détaille les fourchettes locales de la zone, permet d'épingler une zone pour comparer et ouvre directement l'étude de cas complète imprimable en 2 × A3.",
    classroomTip: "En classe : épingler Marseille puis cliquer sur Ashburn ou Mumbai pour contraster.",
  },
  {
    num: 5,
    xPct: 91,
    yPct: 34,
    title: "Lecture multiscalaire E0 → E3 & sources",
    tag: "4 échelles géographiques",
    summary:
      "Emboîte quatre niveaux complémentaires : E0 Monde (câbles, rang), E1 Réseau (mix électrique), E2 Cluster (MW, conflits) et E3 Site (permis, MRAe) — verrouillé quand les données publiques n'existent pas.",
    classroomTip: "En classe : observer pourquoi E3 est verrouillé à Dallas, Singapour ou en Chine.",
  },
  {
    num: 6,
    xPct: 91,
    yPct: 80,
    title: "Contexte territorial & analyse paysagère",
    tag: "Contexte ≠ effet",
    summary:
      "Croise diagramme ombrothermique (P = 2T et mois secs), stress hydrique WRI Aqueduct 4.0 et photographies réelles annotées à débloquer par les élèves.",
    classroomTip: "En classe : distinguer le contexte du territoire de l'effet d'une requête individuelle.",
  },
];

const SLIDE_DECK_URL = "https://nuage02.apps.education.fr/index.php/s/dpWjCmiGXDHggHN";

export const LandingPage: React.FC<Props> = ({
  zones,
  onLaunchGlobe,
  onOpenCaseStudies,
  onOpenMethodology,
}) => {
  const [activeSpot, setActiveSpot] = useState<number>(1);
  const currentSpot =
    INTERFACE_HOTSPOTS.find((h) => h.num === activeSpot) ?? INTERFACE_HOTSPOTS[0];

  return (
    <div className="land-page">
      {/* =====================================================================
          1. HÉRO — ACCROCHE LYCÉENS & ENSEIGNANTS D'HISTOIRE-GÉOGRAPHIE
          ===================================================================== */}
      <section className="land-hero" aria-label="Présentation du projet Delambre">
        <div className="land-hero-inner">
          <div className="land-kicker-row">
            <span className="land-kicker">Géographie · Seconde · Thème 1</span>
            <span className="land-kicker-subtle">
              Sociétés et environnements : des équilibres fragiles · Tour de France des Académies
            </span>
          </div>

          <h1 className="land-title">
            Delambre — <span>Où se calcule l'IA ?</span>
          </h1>
          <p className="land-subtitle">
            <strong>Énergie et eau : estimer sans mentir.</strong> Une application web libre et
            interactive pour localiser, mesurer en fourchettes sourcées et expliquer l'empreinte
            matérielle de l'intelligence artificielle — conçue pour les élèves de lycée et leurs
            professeurs d'Histoire-Géographie.
          </p>

          <div className="land-cta-row">
            <button type="button" className="btn-primary land-cta-main" onClick={onLaunchGlobe}>
              🌍 Lancer le Globe 3D interactif
            </button>
            <button
              type="button"
              className="btn-ghost land-cta-sec"
              onClick={() => onOpenCaseStudies(null)}
            >
              📚 Explorer les 10 études de cas (2 × A3)
            </button>
            <button type="button" className="btn-ghost land-cta-sec" onClick={onOpenMethodology}>
              📐 Comprendre la méthode &amp; les sources
            </button>
          </div>

          <div className="land-audience-strip">
            <div className="land-aud-pill">
              <strong>Pour les élèves :</strong> visualiser le voyage d'une requête, manipuler le
              globe, comparer les territoires et analyser des photos de centres de données.
            </div>
            <div className="land-aud-pill">
              <strong>Pour les enseignants :</strong> scénario clé en main en 4 séances, 10 dossiers
              imprimables en 2 × A3 avec consignes guidées, zéro collecte de données élèves (RGPD).
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. VISITE GUIDÉE DE L'INTERFACE AVEC DESCRIPTEURS SUR landing.jpg
          ===================================================================== */}
      <section className="land-section" aria-label="Découvrir l'interface de Delambre">
        <div className="land-section-head">
          <span className="cs-kicker">Prise en main en 1 minute</span>
          <h2>Lire l'interface de Delambre : 6 zones clés</h2>
          <p className="hint">
            Cliquez sur un repère numéroté sur la capture d'écran (ou sur l'une des cartes dessous)
            pour découvrir le rôle de chaque espace et son usage en classe.
          </p>
        </div>

        <div className="land-shot-layout">
          <figure className="land-shot-frame">
            <div className="land-shot-stage">
              <img
                src="./images/landing/landing.jpg"
                alt="Capture de l'interface Delambre montrant le globe 3D, les paramètres à gauche, les fourchettes globales en haut, la fiche flottante d'Ashburn et les dossiers multiscalaires à droite."
                className="land-shot-img"
              />
              {INTERFACE_HOTSPOTS.map((spot) => {
                const isSelected = spot.num === activeSpot;
                return (
                  <button
                    key={spot.num}
                    type="button"
                    className={isSelected ? "land-pin is-active" : "land-pin"}
                    style={{ left: `${spot.xPct}%`, top: `${spot.yPct}%` }}
                    onClick={() => setActiveSpot(spot.num)}
                    onMouseEnter={() => setActiveSpot(spot.num)}
                    aria-pressed={isSelected}
                    aria-label={`Zone ${spot.num} : ${spot.title}`}
                  >
                    {spot.num}
                  </button>
                );
              })}
            </div>
            <figcaption className="land-shot-active-caption" aria-live="polite">
              <div className="land-mobile-pin-bar" role="group" aria-label="Choisir une zone de l'interface">
                {INTERFACE_HOTSPOTS.map((spot) => (
                  <button
                    key={`m-${spot.num}`}
                    type="button"
                    className={spot.num === activeSpot ? "land-mpin-btn active" : "land-mpin-btn"}
                    onClick={() => setActiveSpot(spot.num)}
                    aria-pressed={spot.num === activeSpot}
                  >
                    {spot.num}
                  </button>
                ))}
              </div>
              <div className="land-active-head">
                <span className="land-active-num">{currentSpot.num}</span>
                <div>
                  <strong>{currentSpot.title}</strong>
                  <span className="land-active-tag">{currentSpot.tag}</span>
                </div>
              </div>
              <p>{currentSpot.summary}</p>
              <p className="land-active-tip">💡 {currentSpot.classroomTip}</p>
            </figcaption>
          </figure>
        </div>

        {/* Liste complète des 6 descripteurs cliquables */}
        <div className="land-descriptors-grid">
          {INTERFACE_HOTSPOTS.map((spot) => {
            const isSelected = spot.num === activeSpot;
            return (
              <button
                key={spot.num}
                type="button"
                className={isSelected ? "land-desc-card is-active" : "land-desc-card"}
                onClick={() => setActiveSpot(spot.num)}
                aria-pressed={isSelected}
              >
                <div className="land-desc-top">
                  <span className="land-desc-num">{spot.num}</span>
                  <span className="land-desc-tag">{spot.tag}</span>
                </div>
                <h3>{spot.title}</h3>
                <p>{spot.summary}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          3. MESURER L'INVISIBLE : 1792 (LE MÉRIDIEN) → 2026 (L'IA)
          ===================================================================== */}
      <section className="land-section" aria-label="Origine du nom Delambre">
        <div className="land-section-head">
          <span className="cs-kicker">Pourquoi « Delambre » ?</span>
          <h2>Mesurer l'invisible : 1792 → 2026</h2>
        </div>

        <div className="land-grid-2">
          <article className="land-card land-card-accent">
            <span className="land-year">1792</span>
            <h3>Delambre et Méchain mesurent le méridien de Paris</h3>
            <p>
              Pour définir le mètre, les astronomes Jean-Baptiste Delambre et Pierre Méchain
              mesurent sur le terrain un arc de méridien — ce que l'on ne voit pas — en assumant
              leurs marges d'erreur.
            </p>
          </article>
          <article className="land-card land-card-accent">
            <span className="land-year">2026</span>
            <h3>Une requête d'IA part d'un écran vers un centre de données</h3>
            <p>
              Le « cloud » n'a rien d'immatériel : chaque requête mobilise des serveurs, de
              l'électricité et de l'eau sur un territoire réel. Delambre estime ces grandeurs avec
              des fourchettes sourcées.
            </p>
          </article>
        </div>

        <blockquote className="land-question-box">
          <span className="land-q-label">Question posée aux élèves</span>
          <p>
            « Où se trouve la machine qui répond à ma question ? Que consomme-t-elle, et qui le sait ? »
          </p>
        </blockquote>
      </section>

      {/* =====================================================================
          4. SCÉNARIO PÉDAGOGIQUE EN 4 SÉANCES (LOCALISER · MESURER · EXPLIQUER)
          ===================================================================== */}
      <section className="land-section" aria-label="Scénario pédagogique en quatre séances">
        <div className="land-section-head">
          <span className="cs-kicker">Une classe · Quatre séances</span>
          <h2>Un parcours progressif : Localiser · Mesurer · Expliquer</h2>
          <p className="hint">
            3 niveaux d'autonomie (guidé · semi-guidé · autonome) avec tableaux accessibles
            équivalents et fiches d'introduction et de conclusion guidées.
          </p>
        </div>

        <div className="land-grid-3">
          <article className="land-card">
            <span className="land-step-pill">01 · Localiser</span>
            <h3>Séance 1 — Le voyage d'une requête</h3>
            <p>
              Identifier les 3 inconnues (le lieu, le modèle, le mix électrique) et placer la zone
              de calcul à travers les 4 échelles : <strong>E0 Monde → E1 Réseau → E2 Cluster → E3 Site</strong>.
            </p>
          </article>
          <article className="land-card">
            <span className="land-step-pill">02 · Mesurer</span>
            <h3>Séance 2 — Lire une fourchette</h3>
            <p>
              Relever énergie (Wh), CO₂ (gCO₂eq) et eau (mL) selon l'usage, comparer avec des
              ordres de grandeur du quotidien et repérer le facteur dominant dans l'incertitude.
            </p>
          </article>
          <article className="land-card land-card-warm">
            <span className="land-step-pill is-warm">03 · Expliquer</span>
            <h3>Séances 3 &amp; 4 — Étude de cas &amp; synthèse</h3>
            <p>
              Exploiter l'une des 10 liasses documentaires (8 documents + carte + analyse paysagère),
              confronter les acteurs, puis rédiger une introduction et une conclusion guidées.
            </p>
          </article>
        </div>
      </section>

      {/* =====================================================================
          5. ESPRIT CRITIQUE : CE QUE DELAMBRE FAIT ET NE PRÉTEND PAS
          ===================================================================== */}
      <section className="land-section" aria-label="Esprit critique et limites méthodologiques">
        <div className="land-section-head">
          <span className="cs-kicker">Esprit critique · Preuve et incertitude</span>
          <h2>Ce que Delambre montre — et ce qu'il ne prétend pas</h2>
        </div>

        <div className="land-grid-3">
          <article className="land-card">
            <h3>Distinguer les niveaux de preuve</h3>
            <p>
              Chaque donnée porte un badge explicite (<strong>Mesuré</strong>,{" "}
              <strong>Déclaré</strong>, <strong>Rapporté</strong>, <strong>Modélisé</strong>,{" "}
              <strong>Contexte</strong>, <strong>Non déterminable</strong>) avec sa source et sa
              date.
            </p>
          </article>
          <article className="land-card land-card-warm">
            <h3>Contexte ≠ effet individuel</h3>
            <p>
              Le diagramme ombrothermique et le stress hydrique décrivent le territoire d'accueil.
              Une requête individuelle d'élève n'explique jamais à elle seule une pression locale.
            </p>
          </article>
          <article className="land-card">
            <h3>L'opacité est un résultat</h3>
            <p>
              Quand un registre public n'existe pas (Dallas, Singapour, Chine), le palier{" "}
              <strong>E3 reste verrouillé</strong> et la donnée s'affiche « non déterminable » : un
              fait géographique à analyser en classe.
            </p>
          </article>
        </div>
      </section>

      {/* =====================================================================
          6. 10 ÉTUDES DE CAS PRÊTES À L'EMPLOI & CADRE INSTITUTIONNEL
          ===================================================================== */}
      <section className="land-section" aria-label="Accès direct aux 10 études de cas">
        <div className="land-section-head">
          <span className="cs-kicker">Ressources prêtes pour la classe</span>
          <h2>10 territoires d'étude dans le monde</h2>
          <p className="hint">
            Cliquez sur un pôle pour ouvrir directement son étude de cas complète (carte 4 tuiles, 8
            documents convertis en système métrique, consignes guidées et export 2 × A3).
          </p>
        </div>

        <div className="land-zones-chips">
          {zones.map((z) => (
            <button
              key={z.id}
              type="button"
              className="land-zone-chip"
              onClick={() => onOpenCaseStudies(z.id)}
            >
              <strong>{z.name}</strong>
              <span>{z.country}</span>
            </button>
          ))}
        </div>

        <div className="land-footer-grid">
          <div className="land-card">
            <h3>Prolongements interdisciplinaires</h3>
            <p>
              <strong>Géographie Seconde</strong> (Thème 1 — Sociétés et environnements : des
              équilibres fragiles) · <strong>SNT</strong> (Internet &amp; données) ·{" "}
              <strong>EMC</strong> · <strong>EMI</strong> (critique des sources) ·{" "}
              <strong>EDD</strong>.
            </p>
          </div>
          <div className="land-card">
            <h3>Commun numérique libre &amp; RGPD</h3>
            <p>
              Hébergé sur la <strong>Forge des communs numériques éducatifs</strong>. Code sous
              licence <strong>MIT</strong>, ressources pédagogiques sous{" "}
              <strong>CC BY-SA 4.0</strong>. Application 100 % statique, accessible (RGAA), aucune
              donnée personnelle collectée.
            </p>
            <div className="land-footer-links">
              <a href={SLIDE_DECK_URL} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                🎞️ Diaporama de présentation
              </a>
              <button type="button" className="btn-primary" onClick={onLaunchGlobe}>
                🌍 Ouvrir Delambre →
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
