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
  "src:ml-energy": "Énergie d'inférence par token (benchmarks GPU ouverts)",
  "src:ecologits": "Modélisation énergie / tokens pour modèles propriétaires & MoE",
  "src:ember-grid-2025": "Intensité carbone annuelle des réseaux électriques (location-based)",
  "src:wue-literature-2025": "PUE régional, WUE sur site et facteur eau réseau (EWIF)",
  "src:era5-1991-2020": "Normales climatiques et diagrammes ombrothermiques 1991–2020",
  "src:wri-aqueduct-4": "Catégories et scores de stress hydrique par bassin versant",
  "src:ademe-emprinte": "Facteurs d'équivalents comparatifs (usages quotidiens & numériques)",
  "src:iea-energy-ai-2025": "Cadrage mondial E0 — électricité et centres de données IA",
};

function inferSourceRole(id: string, title: string): string {
  if (SOURCE_ROLE_LABELS[id]) return SOURCE_ROLE_LABELS[id];
  const low = `${id} ${title}`.toLowerCase();
  if (low.includes("e3") || low.includes("mrae") || low.includes("planning") || low.includes("loudoun") || low.includes("pleanala") || low.includes("georisques") || low.includes("mpcb")) {
    return "Dossier administratif local (palier E3 Site)";
  }
  if (low.includes("eirgrid") || low.includes("ercot") || low.includes("pjm") || low.includes("rte") || low.includes("neso") || low.includes("ema") || low.includes("aemo")) {
    return "Données réseau électrique et raccordement (palier E1)";
  }
  if (low.includes("water") || low.includes("eau") || low.includes("aqueduct")) {
    return "Ressource en eau et stress hydrique";
  }
  if (low.includes("openai") || low.includes("anthropic") || low.includes("google") || low.includes("mistral") || low.includes("deepseek") || low.includes("qwen") || low.includes("meta") || low.includes("xai")) {
    return "Documentation modèle, régions cloud ou architecture";
  }
  return "Source documentaire / contexte territorial (E0–E2)";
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
        <span className="cs-kicker">Transparence scientifique · Sans boîte noire</span>
        <h2>Algorithmes de calcul, pondérations et registre des sources</h2>
        <p className="hint">
          Delambre calcule exclusivement par <strong>intervalles sourcés [min · central · max]</strong>{" "}
          en propageant les incertitudes de bout en bout. Toute donnée absente reste{" "}
          <code>non_determinable</code> sans jamais être remplacée par une valeur fictive.
        </p>

        <nav className="meth-anchors" aria-label="Navigation dans la page méthode">
          <a href="#meth-algos" className="chip-btn">1. Algorithmes &amp; calcul en direct</a>
          <a href="#meth-variance" className="chip-btn">2. Sensibilité &amp; incertitude</a>
          <a href="#meth-weights" className="chip-btn">3. Pondérations &amp; preuves</a>
          <a href="#meth-sources" className="chip-btn">
            4. Sources ({dataset.manifest.sources.length})
          </a>
        </nav>
      </header>

      {/* =====================================================================
          1. ALGORITHMES DE CALCUL PAR INTERVALLES + TRACE EN DIRECT
          ===================================================================== */}
      <article id="meth-algos" className="meth-section">
        <h3>1. Algorithmes de calcul par intervalles (énergie, CO₂, eau)</h3>
        <p className="subtext">
          Implémentés de manière identique côté Python (<code>builder/delambre_builder/compute/intervals.py</code>)
          et côté navigateur (<code>web/src/core/calc.ts</code>).
        </p>

        <div className="meth-grid-3">
          <div className="meth-card">
            <span className="meth-step-tag">Étape A · Énergie</span>
            <h4>Énergie d'une requête (Wh, PUE inclus)</h4>
            <div className="meth-formula">
              <code>
                E = (T<sub>in</sub> × m<sub>ctx</sub> × e<sub>in</sub> + T<sub>out</sub> × e
                <sub>out</sub> + E<sub>mod</sub>) × PUE
              </code>
            </div>
            <ul className="meth-list">
              <li>
                <strong>T<sub>in</sub>, T<sub>out</sub></strong> : nombre de tokens d'entrée et de sortie
                associés à l'usage (fourchette <code>[min, central, max]</code>).
              </li>
              <li>
                <strong>m<sub>ctx</sub></strong> : multiplicateur de longueur de contexte (<code>×1</code>{" "}
                à <code>×4</code>, majore les tokens d'entrée).
              </li>
              <li>
                <strong>e<sub>in</sub>, e<sub>out</sub></strong> : énergie IT par token (Wh/token) selon
                la famille de modèle et son architecture (dense, MoE, raisonnement).
              </li>
              <li>
                <strong>E<sub>mod</sub></strong> : surcoût modalité éventuel (ex. génération d'image).
              </li>
              <li>
                <strong>PUE</strong> : <em>Power Usage Effectiveness</em> régional (refroidissement,
                pertes électriques du bâtiment).
              </li>
            </ul>
          </div>

          <div className="meth-card">
            <span className="meth-step-tag">Étape B · Carbone</span>
            <h4>Émissions de CO₂ (gCO₂eq, location-based)</h4>
            <div className="meth-formula">
              <code>
                CO₂ = (E<sub>Wh</sub> / 1 000) × I<sub>réseau</sub>
              </code>
            </div>
            <ul className="meth-list">
              <li>
                <strong>Comptabilité location-based</strong> : reflète le mix physique réel du réseau
                électrique de la zone (et non les certificats <em>market-based</em> / PPA).
              </li>
              <li>
                <strong>I<sub>réseau</sub></strong> : intensité carbone annuelle moyenne en{" "}
                <code>gCO₂eq/kWh</code> (Ember Yearly Electricity Data).
              </li>
              <li>
                <strong>Propagation stricte</strong> : si <code>I<sub>réseau</sub></code> est{" "}
                <code>non_determinable</code> sur une zone, le CO₂ de cette zone reste{" "}
                <code>null</code> (aucune valeur par défaut silencieuse).
              </li>
            </ul>
          </div>

          <div className="meth-card">
            <span className="meth-step-tag">Étape C · Eau</span>
            <h4>Eau totale (mL, site + réseau électrique)</h4>
            <div className="meth-formula">
              <code>
                Eau<sub>site</sub> = (E<sub>IT</sub>) × WUE<sub>site</sub>
                <br />
                Eau<sub>réseau</sub> = E<sub>Wh</sub> × EWIF<sub>réseau</sub>
                <br />
                Eau<sub>totale</sub> = Eau<sub>site</sub> + Eau<sub>réseau</sub>
              </code>
            </div>
            <ul className="meth-list">
              <li>
                <strong>Conversion directe</strong> : <code>1 Wh × 1 L/kWh = 1 mL</code>.
              </li>
              <li>
                <strong>Eau sur site (WUE)</strong> : refroidissement évaporatif ou boucle fermée ;
                <code>E<sub>IT</sub></code> est encadré prudemment par{" "}
                <code>[E<sub>min</sub>/PUE<sub>max</sub>, E<sub>max</sub>/PUE<sub>min</sub>]</code>.
              </li>
              <li>
                <strong>Eau réseau (EWIF)</strong> : évaporation et refroidissement liés à la
                production d'électricité (centrales thermiques, nucléaires, hydroélectricité).
              </li>
            </ul>
          </div>
        </div>

        {/* Trace numérique en direct sur le scénario courant */}
        <div className="meth-live-box">
          <h4>Application en direct à votre scénario actif</h4>
          <p className="subtext">
            Usage : <strong>{usage.label}</strong> (contexte <strong>×{contextMultiplier}</strong>) ·
            Modèle : <strong>{model.label}</strong> · Zone inspectée :{" "}
            <strong>{activeZone.name}</strong> ({activeZone.grid_zone})
          </p>
          <div className="cs-table-wrap">
            <table className="data-table compact-table">
              <thead>
                <tr>
                  <th scope="col">Paramètre / Sortie</th>
                  <th scope="col">Fourchette [min – max · central]</th>
                  <th scope="col">Rôle dans le calcul</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Tokens entrée (×{contextMultiplier}) / sortie</th>
                  <td>
                    {formatRange(tIn, "tok", 2)} / {formatRange(tOut, "tok", 2)}
                  </td>
                  <td>Volume de calcul demandé par l'usage</td>
                </tr>
                <tr>
                  <th scope="row">Énergie IT / token (entrée · sortie)</th>
                  <td>
                    {eIn ? `${formatSigFr(eIn.central * 1000, 2)} mWh/ktok` : "N/D"} ·{" "}
                    {eOut ? `${formatSigFr(eOut.central * 1000, 2)} mWh/ktok` : "N/D"}
                  </td>
                  <td>Profil énergétique de la famille de modèle</td>
                </tr>
                <tr>
                  <th scope="row">PUE de la zone ({activeZone.name})</th>
                  <td>{formatRange(pue, "", 3)}</td>
                  <td>Surcoût d'infrastructure et refroidissement</td>
                </tr>
                <tr>
                  <th scope="row">Intensité carbone réseau ({activeZone.grid_zone})</th>
                  <td>{formatRange(gridI, "gCO₂eq/kWh", 2)}</td>
                  <td>Facteur d'émission location-based</td>
                </tr>
                <tr>
                  <th scope="row">WUE site · EWIF réseau</th>
                  <td>
                    {formatRange(wue, "L/kWh", 2)} · {formatRange(ewif, "L/kWh", 2)}
                  </td>
                  <td>Eau directe (refroidissement) + eau amont (électricité)</td>
                </tr>
                <tr className="row-selected">
                  <th scope="row">Résultat sur {activeZone.name}</th>
                  <td>
                    <strong>
                      {formatRange(activeCalc?.energyWh ?? null, "Wh", 2)} ·{" "}
                      {formatRange(activeCalc?.co2G ?? null, "gCO₂eq", 2)} ·{" "}
                      {formatRange(activeCalc?.waterTotalMl ?? null, "mL", 2)}
                    </strong>
                  </td>
                  <td>Avant pondération multi-zones</td>
                </tr>
                <tr className="row-selected">
                  <th scope="row">Résultat pondéré global ({activeWeights.length} zone(s))</th>
                  <td>
                    <strong>
                      {formatRange(weighted.energyWh, "Wh", 2)} ·{" "}
                      {formatRange(weighted.co2G, "gCO₂eq", 2)} ·{" "}
                      {formatRange(weighted.waterTotalMl, "mL", 2)}
                    </strong>
                  </td>
                  <td>
                    {weightMode === "sourced" ? "Pondération sourcée (non calibrée)" : "Scénario manuel"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="callout callout-warn">
          <strong>Périmètre explicitement exclu :</strong> fabrication du matériel informatique
          (<em>embodied carbon</em>), entraînement initial des modèles, transport réseau (fibre,
          câbles sous-marins, 4G/5G), consommation du terminal élève/enseignant et comptabilité
          électrique <em>market-based</em>.
        </div>
      </article>

      {/* =====================================================================
          2. MÉTHODE DE SENSIBILITÉ / DÉCOMPOSITION DE L'INCERTITUDE
          ===================================================================== */}
      <article id="meth-variance" className="meth-section">
        <h3>2. Méthode de décomposition de l'incertitude (« Ce qui domine »)</h3>
        <div className="meth-grid-2">
          <div className="meth-card">
            <h4>Analyse de sensibilité univariée (OAT — One-At-a-Time)</h4>
            <p className="subtext">
              Pour déterminer quel facteur explique le plus l'amplitude de la fourchette finale (en
              CO₂), Delambre évalue la fonction <code>f(modèle, usage, PUE, réseau)</code> en faisant
              varier <strong>un seul groupe de paramètres à la fois</strong> entre sa borne{" "}
              <code>min</code> et sa borne <code>max</code>, les trois autres restant fixés à leur
              valeur centrale :
            </p>
            <div className="meth-formula">
              <code>
                span<sub>k</sub> = | f(max<sub>k</sub>) − f(min<sub>k</sub>) |
                <br />
                Part<sub>k</sub> (%) = 100 × span<sub>k</sub> / (span<sub>modèle</sub> + span
                <sub>usage</sub> + span<sub>PUE</sub> + span<sub>réseau</sub>)
              </code>
            </div>
          </div>

          <div className="meth-card">
            <h4>Pourquoi ces 4 facteurs et comment les lire ?</h4>
            <ul className="meth-list">
              <li>
                <strong>Modèle (taille / architecture)</strong> : domine fortement pour les modèles
                propriétaires dont le nombre de paramètres actifs n'est pas divulgué (fourchette
                élargie assumée).
              </li>
              <li>
                <strong>Usage (tokens &amp; contexte)</strong> : domine sur les sessions longues
                (<em>vibe coding</em>, RAG sur dossier, contexte ×4).
              </li>
              <li>
                <strong>Réseau électrique (gCO₂eq/kWh)</strong> : pèse davantage sur les réseaux à
                forte variabilité ou incertitude régionale (ex. Chine du Nord, ERCOT).
              </li>
              <li>
                <strong>PUE</strong> : varie typiquement entre 1,10 et 1,55 selon le climat et l'âge
                des campus.
              </li>
            </ul>
          </div>
        </div>
      </article>

      {/* =====================================================================
          3. CHOIX DE PONDÉRATION DES ZONES & ÉCHELLE DES NIVEAUX DE PREUVE
          ===================================================================== */}
      <article id="meth-weights" className="meth-section">
        <h3>3. Choix de pondération des zones et règles de preuve</h3>

        <div className="meth-grid-2">
          <div className="meth-card">
            <h4>Pondération des zones plausibles (somme = 100 %)</h4>
            <ul className="meth-list">
              <li>
                <strong>Mode « Pondération sourcée » (lecture seule)</strong> : chaque modèle possède
                une répartition par défaut (<code>default_zone_weights</code>) construite à partir
                des régions cloud officiellement déclarées par l'éditeur (ex. AWS us-east-1 Ashburn,
                Azure East US, eu-west-1 Dublin, Alibaba Singapour/Zhangjiakou). Cette pondération
                est explicitement étiquetée <strong>« non calibrée »</strong> car aucun éditeur ne
                publie le routage géographique réel en temps réel des requêtes.
              </li>
              <li>
                <strong>Mode « Scénario manuel »</strong> : l'utilisateur fixe librement le poids
                d'une zone (<code>0–100 %</code>). L'algorithme{" "}
                <code>normalizeWeightsWithEdit</code> verrouille la zone modifiée et rééquilibre
                proportionnellement les autres zones afin de garantir exactement{" "}
                <code>∑ wᵢ = 1</code>.
              </li>
              <li>
                <strong>Agrégation</strong> : chaque borne globale est la combinaison linéaire{" "}
                <code>∑ wᵢ × borneᵢ</code>. Si une zone pondérée a un CO₂{" "}
                <code>non_determinable</code>, le total signale explicitement la part manquante.
              </li>
            </ul>
            {activeWeights.length > 0 && (
              <p className="subtext">
                <strong>Répartition active :</strong>{" "}
                {activeWeights.map((w) => `${w.name} (${w.pct} %)`).join(" · ")}
              </p>
            )}
          </div>

          <div className="meth-card">
            <h4>Échelle des 6 niveaux de preuve &amp; « Contexte ≠ effet »</h4>
            <div className="cs-table-wrap">
              <table className="data-table compact-table">
                <thead>
                  <tr>
                    <th scope="col">Niveau</th>
                    <th scope="col">Signification</th>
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
            <p className="subtext" style={{ marginTop: "0.45rem" }}>
              <strong>Principe « Contexte ≠ effet » :</strong> les diagrammes ombrothermiques
              (ERA5) et le stress hydrique (Aqueduct 4.0) décrivent le territoire d'accueil ; une
              requête individuelle d'IA ne peut jamais être présentée comme la cause d'une sécheresse
              locale.
            </p>
          </div>
        </div>
      </article>

      {/* =====================================================================
          4. REGISTRE COMPLET DES SOURCES ET INTÉGRITÉ DU BUILD
          ===================================================================== */}
      <article id="meth-sources" className="meth-section">
        <div className="meth-sources-head">
          <div>
            <h3>4. Registre complet des sources ({dataset.manifest.sources.length})</h3>
            <p className="subtext">
              Build <code>v{dataset.manifest.version}</code> · généré le{" "}
              <code>{dataset.manifest.built_at}</code> · <strong>{fileCount} fichiers JSON</strong>{" "}
              validés par JSON Schema Draft 2020-12 et empreintes SHA-256 ·{" "}
              <strong>{dataset.manifest.non_determinable_fields.length}</strong> champ(s) non
              déterminable(s).
            </p>
          </div>
          <label className="meth-search-wrap">
            <span className="sr-only">Filtrer les sources</span>
            <input
              type="search"
              className="meth-search-input"
              placeholder="Filtrer par organisme, usage, licence…"
              value={sourceQuery}
              onChange={(e) => setSourceQuery(e.target.value)}
            />
          </label>
        </div>

        <div className="cs-table-wrap">
          <table className="data-table">
            <caption>
              Sources datées et licences enregistrées dans manifest.json ({filteredSources.length}{" "}
              affichées)
            </caption>
            <thead>
              <tr>
                <th scope="col">Source &amp; lien</th>
                <th scope="col">Usage dans Delambre</th>
                <th scope="col">Collecte</th>
                <th scope="col">Fraîcheur max</th>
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
                    <div className="subtext">
                      <code>{src.id}</code>
                    </div>
                  </td>
                  <td>{inferSourceRole(src.id, src.name)}</td>
                  <td>{src.retrieved}</td>
                  <td>{src.max_age_days} j</td>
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
