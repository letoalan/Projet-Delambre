import React, { useMemo, useState } from "react";
import {
  formatRange,
  formatSigFr,
  intervalFromMeasure,
  type WeightedCalculation,
  type ZoneCalculation,
} from "../../core/calc";
import type { ModelProfile, Usage, Zone } from "../../core/schemas";
import type { DelambreDataset } from "../../services/dataLoader";

interface Props {
  dataset: DelambreDataset;
  usage: Usage;
  model: ModelProfile;
  contextMultiplier: number;
  weightMode: "sourced" | "manual";
  zoneWeights: Record<string, number>;
  activeZone: Zone;
  activeCalc: ZoneCalculation | undefined;
  weighted: WeightedCalculation;
}

const SOURCE_ROLE_LABELS: Record<string, string> = {
  "src:ml-energy": "Électricité consommée par les modèles d'IA ouverts (mesures publiques)",
  "src:ecologits": "Ordres de grandeur énergétiques des grands modèles commerciaux",
  "src:ember-grid-2025": "Part de charbon, gaz, nucléaire et renouvelables dans l'électricité par pays",
  "src:wue-literature-2025": "Eau utilisée pour refroidir les salles serveurs et produire l'électricité",
  "src:era5-1991-2020": "Températures, pluies et saisons sèches moyennes (1991–2020)",
  "src:wri-aqueduct-4": "Niveau de stress hydrique (tension sur l'eau) par bassin versant",
  "src:ademe-emprinte": "Équivalents du quotidien et du numérique pour comparer les ordres de grandeur",
  "src:iea-energy-ai-2025": "Cadrage mondial : poids des centres de données dans l'électricité mondiale",
};

const GLOSSARY = [
  {
    term: "Token (jeton de texte)",
    plain:
      "Un petit morceau de mot traité par l'IA. En français, 1 000 tokens correspondent à peu près à 700–750 mots (environ une page et demie).",
  },
  {
    term: "PUE (efficacité du bâtiment)",
    plain:
      "Indique le supplément d'électricité nécessaire pour refroidir et alimenter le centre de données. Un PUE de 1,30 signifie qu'il faut 30 % d'électricité en plus que ce que consomment les seuls ordinateurs.",
  },
  {
    term: "Eau sur site (WUE) & Eau du réseau",
    plain:
      "L'eau sur site sert à refroidir les serveurs (évaporation dans des tours ou climatisation). L'eau du réseau est celle consommée par les centrales électriques (thermiques, nucléaires, barrages) qui fabriquent le courant.",
  },
  {
    term: "Comptabilité réelle du réseau (location-based)",
    plain:
      "On calcule le CO₂ à partir du vrai mélange d'électricité produit sur le territoire (charbon, gaz, nucléaire, éolien…), et non à partir de contrats « verts » achetés sur le papier ailleurs.",
  },
  {
    term: "Fourchette [min – max · central]",
    plain:
      "Parce que plusieurs paramètres restent incertains ou non publiés par les entreprises, Delambre n'affiche jamais un chiffre unique trompeur, mais un encadrement honnête.",
  },
  {
    term: "Contexte ≠ effet",
    plain:
      "Dire qu'un centre de données est installé dans une région sèche décrit le territoire d'accueil ; cela ne permet jamais d'affirmer qu'une question posée par un élève provoque une sécheresse locale.",
  },
];

function inferSourceRole(id: string, name: string): string {
  if (SOURCE_ROLE_LABELS[id]) return SOURCE_ROLE_LABELS[id];
  const low = `${id} ${name}`.toLowerCase();
  if (
    low.includes("e3") ||
    low.includes("mrae") ||
    low.includes("planning") ||
    low.includes("loudoun") ||
    low.includes("pleanala") ||
    low.includes("georisques") ||
    low.includes("mpcb")
  ) {
    return "Dossier administratif ou d'enquête publique local (échelle du site E3)";
  }
  if (
    low.includes("eirgrid") ||
    low.includes("ercot") ||
    low.includes("pjm") ||
    low.includes("rte") ||
    low.includes("neso") ||
    low.includes("ema") ||
    low.includes("aemo")
  ) {
    return "Données officielles du gestionnaire de réseau électrique (échelle E1)";
  }
  if (low.includes("water") || low.includes("eau") || low.includes("aqueduct")) {
    return "Ressource en eau et tension hydrique du bassin";
  }
  if (
    low.includes("openai") ||
    low.includes("anthropic") ||
    low.includes("google") ||
    low.includes("mistral") ||
    low.includes("deepseek") ||
    low.includes("qwen") ||
    low.includes("meta") ||
    low.includes("xai")
  ) {
    return "Documentation éditeur (régions cloud déclarées ou caractéristiques du modèle)";
  }
  return "Source documentaire ou contexte territorial (échelles E0–E2)";
}

export const MethodologyView: React.FC<Props> = ({
  dataset,
  usage,
  model,
  contextMultiplier,
  weightMode,
  zoneWeights,
  activeZone,
  activeCalc,
  weighted,
}) => {
  const [sourceQuery, setSourceQuery] = useState("");

  const grid = dataset.grids[activeZone.grid_zone];
  const water = dataset.water[activeZone.id];

  const tIn = intervalFromMeasure(usage.tokens_in);
  const tOut = intervalFromMeasure(usage.tokens_out);
  const eIn = intervalFromMeasure(model.energy_per_input_token_wh);
  const eOut = intervalFromMeasure(model.energy_per_output_token_wh);
  const pue = intervalFromMeasure(activeZone.pue);
  const gridI = grid ? intervalFromMeasure(grid.carbon_intensity_g_per_kwh) : null;
  const wue = water ? intervalFromMeasure(water.wue_site_l_per_kwh) : null;
  const ewif = water ? intervalFromMeasure(water.grid_water_l_per_kwh) : null;

  const filteredSources = useMemo(() => {
    const q = sourceQuery.trim().toLowerCase();
    if (!q) return dataset.manifest.sources;
    return dataset.manifest.sources.filter(
      (s) =>
        s.id.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.license.toLowerCase().includes(q) ||
        inferSourceRole(s.id, s.name).toLowerCase().includes(q)
    );
  }, [dataset.manifest.sources, sourceQuery]);

  const activeWeights = useMemo(
    () =>
      Object.entries(zoneWeights)
        .filter(([, w]) => w > 0.001)
        .sort((a, b) => b[1] - a[1])
        .map(([zid, w]) => ({
          id: zid,
          name: dataset.zones.find((z) => z.id === zid)?.name ?? zid,
          pct: Math.round(w * 100),
        })),
    [zoneWeights, dataset.zones]
  );

  const fileCount = Object.keys(dataset.manifest.files).length;

  return (
    <section className="meth-container" aria-label="Méthode de calcul, pondérations et sources">
      <header className="meth-hero">
        <span className="cs-kicker">Guide méthodologique · Accessible à tous</span>
        <h2>Comment Delambre estime-t-il l'empreinte d'une requête IA ?</h2>
        <p className="hint">
          Cette page explique <strong>en français courant</strong> d'où viennent les ordres de
          grandeur affichés dans Delambre, pourquoi ils sont présentés sous forme de{" "}
          <strong>fourchettes</strong>, comment les régions du monde sont pondérées, et quelles
          sources publiques alimentent chaque chiffre.
        </p>

        {/* Résumé 30 secondes sans jargon */}
        <div className="meth-tldr">
          <div className="meth-tldr-step">
            <span className="meth-tldr-num">1</span>
            <div>
              <strong>De votre question à l'électricité</strong>
              <p>
                Plus la demande est longue (texte, PDF, conversation) et plus le modèle d'IA est
                puissant, plus les serveurs consomment d'électricité — à laquelle s'ajoute
                l'énergie de climatisation du bâtiment.
              </p>
            </div>
          </div>
          <div className="meth-tldr-step">
            <span className="meth-tldr-num">2</span>
            <div>
              <strong>De l'électricité au CO₂ : le rôle clé de la géographie</strong>
              <p>
                La même requête n'émet pas le même CO₂ selon l'endroit où elle est calculée : un
                réseau alimenté par le charbon émet beaucoup plus qu'un réseau nucléaire, hydraulique
                ou éolien.
              </p>
            </div>
          </div>
          <div className="meth-tldr-step">
            <span className="meth-tldr-num">3</span>
            <div>
              <strong>L'eau et le territoire d'accueil</strong>
              <p>
                Le calcul mobilise de l'eau sur place (refroidissement) et en amont (centrales
                électriques). Delambre replace toujours ces chiffres dans le climat et le stress
                hydrique du bassin versant.
              </p>
            </div>
          </div>
        </div>

        <nav className="meth-anchors" aria-label="Accès rapide aux rubriques">
          <a href="#meth-glossary" className="chip-btn">Repères &amp; vocabulaire</a>
          <a href="#meth-algos" className="chip-btn">1. Les 3 étapes du calcul</a>
          <a href="#meth-variance" className="chip-btn">2. Ce qui fait varier la fourchette</a>
          <a href="#meth-weights" className="chip-btn">3. Pondérations &amp; critique des sources</a>
          <a href="#meth-sources" className="chip-btn">
            4. Toutes les sources ({dataset.manifest.sources.length})
          </a>
        </nav>
      </header>

      {/* =====================================================================
          GLOSSAIRE EXPRESS POUR NON-SPÉCIALISTES
          ===================================================================== */}
      <article id="meth-glossary" className="meth-section">
        <h3>Repères utiles : 6 notions expliquées simplement</h3>
        <div className="meth-grid-3">
          {GLOSSARY.map((item) => (
            <div key={item.term} className="meth-card">
              <h4>{item.term}</h4>
              <p className="meth-plain">{item.plain}</p>
            </div>
          ))}
        </div>
      </article>

      {/* =====================================================================
          1. LES 3 ÉTAPES DU CALCUL (EN FRANÇAIS COURANT + FORMULE DÉPLIABLE)
          ===================================================================== */}
      <article id="meth-algos" className="meth-section">
        <h3>1. Les trois étapes du calcul (en fourchettes)</h3>
        <p className="subtext">
          Plutôt que d'inventer une précision illusoire, Delambre mène chaque étape trois fois :
          avec les hypothèses <strong>basses (min)</strong>, <strong>intermédiaires (central)</strong>{" "}
          et <strong>hautes (max)</strong>. Si une donnée manque, l'application affiche{" "}
          <strong>Non déterminable</strong> au lieu de combler le vide.
        </p>

        <div className="meth-grid-3">
          <div className="meth-card">
            <span className="meth-step-tag">Étape 1 · Électricité</span>
            <h4>Combien d'électricité pour répondre ?</h4>
            <p className="meth-plain">
              On multiplie le <strong>volume de texte lu et rédigé</strong> par l'
              <strong>appétit énergétique du modèle</strong> (un petit modèle ouvert consomme bien
              moins qu'un grand modèle à raisonnement), puis on applique le{" "}
              <strong>surcoût du bâtiment (PUE)</strong> qui inclut la climatisation et les pertes
              électriques.
            </p>
            <p className="meth-plain">
              Si vous allongez le contexte (pièces jointes, long historique ×2 à ×4), la part de
              texte lu augmente d'autant.
            </p>
            <details className="meth-details">
              <summary>Voir la formule mathématique exacte</summary>
              <div className="meth-formula">
                <code>
                  Énergie (Wh) = (Tokens lus × contexte × e<sub>entrée</sub> + Tokens produits × e
                  <sub>sortie</sub> + surcoût image) × PUE
                </code>
              </div>
            </details>
          </div>

          <div className="meth-card">
            <span className="meth-step-tag">Étape 2 · Carbone</span>
            <h4>Combien de CO₂ selon le lieu de calcul ?</h4>
            <p className="meth-plain">
              On multiplie l'électricité consommée par le <strong>contenu carbone réel du réseau</strong>{" "}
              du territoire où tourne le centre de données (mesuré en grammes de CO₂ par
              kilowattheure).
            </p>
            <p className="meth-plain">
              C'est ici que la géographie joue un rôle décisif : un même calcul pèse beaucoup plus
              lourd sur un réseau dominé par le charbon (Inde, Chine du Nord, Australie) que sur le
              réseau français très bas-carbone.
            </p>
            <details className="meth-details">
              <summary>Voir la formule mathématique exacte</summary>
              <div className="meth-formula">
                <code>CO₂ (gCO₂eq) = (Énergie en Wh ÷ 1 000) × Intensité du réseau (gCO₂eq/kWh)</code>
              </div>
            </details>
          </div>

          <div className="meth-card">
            <span className="meth-step-tag">Étape 3 · Eau</span>
            <h4>Combien d'eau mobilisée sur place et en amont ?</h4>
            <p className="meth-plain">
              Delambre additionne deux consommations distinctes :
            </p>
            <ul className="meth-list">
              <li>
                <strong>L'eau du centre de données</strong> : utilisée sur place pour évacuer la
                chaleur des serveurs (très variable selon le climat et la technique de
                refroidissement).
              </li>
              <li>
                <strong>L'eau du réseau électrique</strong> : consommée par les centrales qui
                produisent l'électricité envoyée au centre de données.
              </li>
            </ul>
            <details className="meth-details">
              <summary>Voir la formule mathématique exacte</summary>
              <div className="meth-formula">
                <code>
                  Eau totale (mL) = (Énergie informatique × WUE<sub>site</sub>) + (Énergie totale ×
                  Eau<sub>réseau</sub>)
                </code>
              </div>
            </details>
          </div>
        </div>

        {/* Exemple concret branché en direct sur les réglages de l'utilisateur */}
        <div className="meth-live-box">
          <h4>Exemple concret avec vos réglages actuels</h4>
          <p className="subtext">
            Usage choisi : <strong>{usage.label}</strong> (contexte <strong>×{contextMultiplier}</strong>) ·
            Modèle : <strong>{model.label}</strong> · Zone observée :{" "}
            <strong>{activeZone.name}</strong>
          </p>
          <div className="cs-table-wrap">
            <table className="data-table compact-table">
              <thead>
                <tr>
                  <th scope="col">Ingrédient du calcul</th>
                  <th scope="col">Fourchette retenue</th>
                  <th scope="col">Ce que cela représente</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Volume de texte lu / rédigé</th>
                  <td>
                    {formatRange(tIn, "tokens", 2)} / {formatRange(tOut, "tokens", 2)}
                  </td>
                  <td>Longueur typique de la demande et de la réponse</td>
                </tr>
                <tr>
                  <th scope="row">Appétit énergétique du modèle</th>
                  <td>
                    {eIn ? `${formatSigFr(eIn.central * 1000, 2)} mWh` : "N/D"} /{" "}
                    {eOut ? `${formatSigFr(eOut.central * 1000, 2)} mWh` : "N/D"} (pour 1 000 tokens)
                  </td>
                  <td>Consommation électrique des serveurs selon la taille du modèle</td>
                </tr>
                <tr>
                  <th scope="row">Efficacité du bâtiment (PUE)</th>
                  <td>{formatRange(pue, "", 3)}</td>
                  <td>Surcoût de climatisation et d'alimentation dans la zone</td>
                </tr>
                <tr>
                  <th scope="row">Contenu carbone du réseau ({activeZone.grid_zone})</th>
                  <td>{formatRange(gridI, "gCO₂eq/kWh", 2)}</td>
                  <td>Émissions moyennes du réseau électrique local</td>
                </tr>
                <tr>
                  <th scope="row">Eau sur site · Eau du réseau</th>
                  <td>
                    {formatRange(wue, "L/kWh", 2)} · {formatRange(ewif, "L/kWh", 2)}
                  </td>
                  <td>Refroidissement local + eau liée à la production électrique</td>
                </tr>
                <tr className="row-selected">
                  <th scope="row">Ordre de grandeur sur {activeZone.name}</th>
                  <td>
                    <strong>
                      {formatRange(activeCalc?.energyWh ?? null, "Wh", 2)} ·{" "}
                      {formatRange(activeCalc?.co2G ?? null, "gCO₂eq", 2)} ·{" "}
                      {formatRange(activeCalc?.waterTotalMl ?? null, "mL", 2)}
                    </strong>
                  </td>
                  <td>Si 100 % du calcul avait lieu dans cette seule zone</td>
                </tr>
                <tr className="row-selected">
                  <th scope="row">Ordre de grandeur pondéré ({activeWeights.length} zone(s))</th>
                  <td>
                    <strong>
                      {formatRange(weighted.energyWh, "Wh", 2)} ·{" "}
                      {formatRange(weighted.co2G, "gCO₂eq", 2)} ·{" "}
                      {formatRange(weighted.waterTotalMl, "mL", 2)}
                    </strong>
                  </td>
                  <td>
                    {weightMode === "sourced"
                      ? "Répartition géographique plausible (non calibrée)"
                      : "Votre scénario géographique manuel"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="callout callout-warn">
          <strong>Ce qui n'est volontairement PAS compté ici :</strong> la fabrication des serveurs
          et des puces, l'entraînement initial de l'IA (fait une seule fois avant sa mise en
          service), le transport des données par les câbles et antennes, ainsi que l'électricité de
          l'ordinateur ou du smartphone de l'élève.
        </div>
      </article>

      {/* =====================================================================
          2. POURQUOI UNE FOURCHETTE EST-ELLE LARGE ? (SENSIBILITÉ)
          ===================================================================== */}
      <article id="meth-variance" className="meth-section">
        <h3>2. « Ce qui domine l'incertitude » : comment lire le graphique ?</h3>
        <div className="meth-grid-2">
          <div className="meth-card">
            <h4>Une méthode simple : faire bouger un ingrédient à la fois</h4>
            <p className="meth-plain">
              Quand une fourchette va par exemple de 1 à 10, un élève peut se demander :{" "}
              <em>« Qu'est-ce qu'on connaît le moins bien ? »</em>
            </p>
            <p className="meth-plain">
              Pour répondre, Delambre teste tour à tour chacun des quatre ingrédients (le{" "}
              <strong>modèle</strong>, la <strong>longueur de l'usage</strong>, l'
              <strong>efficacité du bâtiment</strong> et le <strong>réseau électrique</strong>) :
              il fait varier un seul ingrédient de son minimum à son maximum pendant que les trois
              autres restent au milieu, puis transforme l'écart obtenu en pourcentage sur 100 %.
            </p>
            <details className="meth-details">
              <summary>Voir le détail mathématique (analyse univariée)</summary>
              <div className="meth-formula">
                <code>
                  Écart<sub>facteur</sub> = | résultat(max<sub>facteur</sub>) − résultat(min
                  <sub>facteur</sub>) |
                  <br />
                  Part (%) = 100 × Écart<sub>facteur</sub> ÷ somme des 4 écarts
                </code>
              </div>
            </details>
          </div>

          <div className="meth-card">
            <h4>Ce que cela permet de discuter en classe</h4>
            <ul className="meth-list">
              <li>
                <strong>Quand « Modèle » domine</strong> : les grands acteurs privés ne publient
                pas la taille exacte de leurs modèles récents. L'incertitude reflète directement ce
                manque de transparence industrielle.
              </li>
              <li>
                <strong>Quand « Usage » domine</strong> : la façon dont on utilise l'IA (une
                question brève vs un long dossier PDF ou 10 échanges de suite) compte énormément.
              </li>
              <li>
                <strong>Quand « Réseau électrique » domine</strong> : la localisation géographique
                et la composition du mix électrique (ou son opacité régionale) pèsent lourd.
              </li>
              <li>
                <strong>Quand « Bâtiment (PUE) » pèse</strong> : le climat local et l'âge des
                installations de refroidissement font varier la facture.
              </li>
            </ul>
          </div>
        </div>
      </article>

      {/* =====================================================================
          3. CHOIX DE PONDÉRATION GÉOGRAPHIQUE & CRITIQUE DES SOURCES
          ===================================================================== */}
      <article id="meth-weights" className="meth-section">
        <h3>3. Comment les zones géographiques sont-elles pondérées — et comment critiquer les chiffres ?</h3>

        <div className="meth-grid-2">
          <div className="meth-card">
            <h4>Pourquoi pondérer plusieurs territoires ?</h4>
            <p className="meth-plain">
              Lorsqu'un élève envoie une requête à un service d'IA, aucune entreprise ne publie
              publiquement dans quel centre de données précis elle a été traitée à la seconde près.
              Delambre propose donc deux façons transparentes d'explorer cette incertitude
              géographique :
            </p>
            <ul className="meth-list">
              <li>
                <strong>Pondération sourcée (par défaut, « non calibrée »)</strong> : chaque modèle
                est réparti entre les grandes régions cloud officiellement déclarées par son
                éditeur (par ex. Virginie du Nord, Texas, Irlande, France, Singapour ou Chine du
                Nord). C'est une hypothèse documentée, pas une mesure de trafic réel.
              </li>
              <li>
                <strong>Scénario manuel (pour tester des hypothèses en classe)</strong> : vous
                pouvez déplacer librement les curseurs pour comparer « Et si 100 % du calcul se
                faisait en France ? au Texas ? en Inde ? ». Les autres curseurs s'ajustent
                automatiquement pour que le total reste toujours égal à <strong>100 %</strong>.
              </li>
            </ul>
            {activeWeights.length > 0 && (
              <p className="subtext">
                <strong>Répartition active en ce moment :</strong>{" "}
                {activeWeights.map((w) => `${w.name} (${w.pct} %)`).join(" · ")}
              </p>
            )}
          </div>

          <div className="meth-card">
            <h4>Une grille de critique de sources en 6 niveaux de preuve</h4>
            <p className="meth-plain">
              Comme en histoire-géographie face à un document, chaque chiffre de Delambre porte un
              badge indiquant son degré de solidité :
            </p>
            <div className="cs-table-wrap">
              <table className="data-table compact-table">
                <thead>
                  <tr>
                    <th scope="col">Badge</th>
                    <th scope="col">Ce que cela signifie</th>
                  </tr>
                </thead>
                <tbody>
                  {dataset.evidenceRules.proof_levels.map((lvl) => (
                    <tr key={lvl.id}>
                      <th scope="row">{lvl.label}</th>
                      <td>{lvl.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </article>

      {/* =====================================================================
          4. REGISTRE COMPLET DES SOURCES
          ===================================================================== */}
      <article id="meth-sources" className="meth-section">
        <div className="meth-sources-head">
          <div>
            <h3>4. Toutes les sources publiques utilisées ({dataset.manifest.sources.length})</h3>
            <p className="subtext">
              Version des données <code>v{dataset.manifest.version}</code> · mise à jour le{" "}
              <code>{dataset.manifest.built_at.slice(0, 10)}</code> · {fileCount} fichiers contrôlés
              automatiquement · chaque source ci-dessous est directement consultable.
            </p>
          </div>
          <label className="meth-search-wrap">
            <span className="sr-only">Rechercher une source</span>
            <input
              type="search"
              className="meth-search-input"
              placeholder="Rechercher (eau, Ember, ADEME, climat, MRAe…)"
              value={sourceQuery}
              onChange={(e) => setSourceQuery(e.target.value)}
            />
          </label>
        </div>

        <div className="cs-table-wrap">
          <table className="data-table">
            <caption>
              Sources datées et licences enregistrées dans Delambre ({filteredSources.length}{" "}
              affichées)
            </caption>
            <thead>
              <tr>
                <th scope="col">Source (lien direct)</th>
                <th scope="col">À quoi elle sert dans Delambre</th>
                <th scope="col">Date de collecte</th>
                <th scope="col">Licence</th>
              </tr>
            </thead>
            <tbody>
              {filteredSources.map((src) => (
                <tr key={src.id}>
                  <td>
                    <a href={src.url} target="_blank" rel="noopener noreferrer">
                      <strong>{src.name}</strong>
                    </a>
                  </td>
                  <td>{inferSourceRole(src.id, src.name)}</td>
                  <td>{src.retrieved}</td>
                  <td>{src.license}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
};
