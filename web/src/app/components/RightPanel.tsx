import React, { useEffect, useState } from "react";
import type { VarianceShares, WeightedCalculation, ZoneCalculation } from "../../core/calc";
import type {
  EquivalentsFile,
  ProofLevel,
  ScaleDocsFile,
  ScaleId,
  Zone,
  ZoneContext,
} from "../../core/schemas";
import { loadScaleDocs, loadZoneContext } from "../../services/dataLoader";
import { useDelambreStore } from "../store";
import {
  ClimateAndWaterCharts,
  ProofBadge,
  VarianceStackedBar,
  ZoneComparisonChart,
} from "./Charts";
import { EquivalentsPanel } from "./EquivalentsPanel";
import { LandscapeModal } from "./LandscapeModal";

interface Props {
  zones: Zone[];
  perZone: Record<string, ZoneCalculation>;
  weighted: WeightedCalculation;
  equivalents: EquivalentsFile;
  activeZone: Zone;
  activeScale: ScaleId;
  onSelectScale: (scale: ScaleId) => void;
  variance: VarianceShares;
}

const SCALES: Array<{ id: ScaleId; short: string; title: string }> = [
  { id: "E0", short: "E0", title: "Monde" },
  { id: "E1", short: "E1", title: "Réseau" },
  { id: "E2", short: "E2", title: "Cluster" },
  { id: "E3", short: "E3", title: "Site" },
];

const MIX_META: Record<string, { label: string; color: string }> = {
  nucleaire: { label: "Nucléaire", color: "#56B4E9" },
  hydraulique: { label: "Hydraulique", color: "#0072B2" },
  eolien: { label: "Éolien", color: "#009E73" },
  solaire: { label: "Solaire", color: "#F0E442" },
  gaz: { label: "Gaz", color: "#E69F00" },
  charbon: { label: "Charbon", color: "#D55E00" },
  autres: { label: "Autres", color: "#CC79A7" },
};

const ScaleSpecificBlock: React.FC<{
  scale: ScaleId;
  data: Record<string, unknown> | undefined;
}> = ({ scale, data }) => {
  if (!data || Object.keys(data).length === 0) return null;

  if (scale === "E0") {
    return (
      <div className="scale-card scale-card-e0" aria-label="Indicateurs mondiaux E0">
        <h3>Place dans le calcul mondial</h3>
        <dl className="scale-dl">
          <div>
            <dt>Rang / poids</dt>
            <dd>{String(data.global_rank ?? "—")}</dd>
          </div>
          <div>
            <dt>Part de capacité estimée</dt>
            <dd>{String(data.estimated_market_share ?? "—")}</dd>
          </div>
          <div>
            <dt>Connectivité &amp; câbles</dt>
            <dd>{String(data.connectivity_role ?? "—")}</dd>
          </div>
          <div>
            <dt>Dynamique géopolitique</dt>
            <dd>{String(data.geopolitics_note ?? "—")}</dd>
          </div>
        </dl>
      </div>
    );
  }

  if (scale === "E1") {
    const mix = (data.mix_pct as Record<string, number> | undefined) ?? {};
    const entries = Object.entries(mix)
      .filter(([, v]) => v > 0)
      .sort((a, b) => b[1] - a[1]);
    let cursor = 0;

    return (
      <div className="scale-card scale-card-e1" aria-label="Mix électrique et réseau E1">
        <h3>Mix électrique &amp; contraintes réseau</h3>
        <p className="subtext">
          <strong>Opérateur :</strong> {String(data.grid_operator ?? "—")}
        </p>

        {entries.length > 0 && (
          <div className="mix-block">
            <svg className="stacked-svg" viewBox="0 0 300 24" role="img" aria-label="Mix électrique en pourcentage">
              <title>Mix électrique de la zone de réseau</title>
              {entries.map(([k, pct]) => {
                const w = (pct / 100) * 300;
                const x = cursor;
                cursor += w;
                const meta = MIX_META[k] ?? { label: k, color: "#94a3b8" };
                return (
                  <rect
                    key={k}
                    x={x}
                    y="2"
                    width={w}
                    height="20"
                    fill={meta.color}
                    stroke="#0f172a"
                    strokeWidth="1"
                  >
                    <title>{`${meta.label} : ${pct} %`}</title>
                  </rect>
                );
              })}
            </svg>
            <ul className="mix-legend">
              {entries.map(([k, pct]) => {
                const meta = MIX_META[k] ?? { label: k, color: "#94a3b8" };
                return (
                  <li key={k}>
                    <span className="swatch" style={{ backgroundColor: meta.color }} aria-hidden="true" />
                    {meta.label} <strong>{pct} %</strong>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <dl className="scale-dl">
          <div>
            <dt>Tension / saturation</dt>
            <dd>{String(data.grid_tension ?? "—")}</dd>
          </div>
          <div>
            <dt>Cadre politique &amp; raccordement</dt>
            <dd>{String(data.policy_frame ?? "—")}</dd>
          </div>
        </dl>
      </div>
    );
  }

  if (scale === "E2") {
    return (
      <div className="scale-card scale-card-e2" aria-label="Pressions locales E2">
        <h3>Pressions à l'échelle du cluster</h3>
        <dl className="scale-dl">
          <div>
            <dt>Puissance installée / annoncée</dt>
            <dd>{String(data.installed_capacity_mw ?? "—")}</dd>
          </div>
          <div>
            <dt>Densité du cluster</dt>
            <dd>{String(data.cluster_sites_count ?? "—")}</dd>
          </div>
          <div>
            <dt>Refroidissement dominant</dt>
            <dd>{String(data.cooling_typology ?? "—")}</dd>
          </div>
          <div>
            <dt>Conflits &amp; pressions locales</dt>
            <dd>{String(data.local_tensions ?? "—")}</dd>
          </div>
        </dl>
      </div>
    );
  }

  // E3 Site
  const facts = Array.isArray(data.key_dossier_facts) ? (data.key_dossier_facts as string[]) : [];
  return (
    <div className="scale-card scale-card-e3" aria-label="Dossier administratif E3">
      <h3>Ce que disent les dossiers de site</h3>
      <p className="subtext">
        <strong>Procédure :</strong> {String(data.case_type ?? "—")}
      </p>
      {facts.length > 0 && (
        <ul className="dossier-facts">
          {facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      )}
      <p className="subtext">
        <strong>Consultation publique :</strong> {String(data.public_consultation ?? "—")}
      </p>
    </div>
  );
};

export const RightPanel: React.FC<Props> = ({
  zones,
  perZone,
  weighted,
  equivalents,
  activeZone,
  activeScale,
  onSelectScale,
  variance,
}) => {
  const [docsFile, setDocsFile] = useState<ScaleDocsFile | null>(null);
  const [context, setContext] = useState<ZoneContext | null>(null);
  const [loading, setLoading] = useState(false);
  const [contextWarnOpen, setContextWarnOpen] = useState(false);
  const [proofFilter, setProofFilter] = useState<ProofLevel | "all">("all");
  const [imgFailed, setImgFailed] = useState(false);
  const [landscapeOpen, setLandscapeOpen] = useState(false);

  const {
    activeFactorFilter,
    setActiveFactorFilter,
    compareZoneIds,
    setCompareZoneIds,
    openCaseStudy,
  } = useDelambreStore();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setProofFilter("all");
    setImgFailed(false);
    Promise.all([loadScaleDocs(activeZone.id, activeScale), loadZoneContext(activeZone.id)])
      .then(([docs, ctx]) => {
        if (!cancelled) {
          setDocsFile(docs);
          setContext(ctx);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeZone.id, activeScale]);

  const filteredDocs =
    docsFile?.documents
      .filter((d) => proofFilter === "all" || d.proof === proofFilter)
      .sort((a, b) => b.date.localeCompare(a.date)) ?? [];

  const cleanDisclaimer =
    "Ces indicateurs décrivent le territoire d'accueil. Une requête individuelle ne peut pas être présentée comme la cause d'un phénomène climatique ou hydrique local.";

  return (
    <aside className="panel panel-right" aria-label="Dossiers par échelle, contexte et incertitude">
      {/* Fil ordonné horizontal E0 -> E3 avec verrouillage E3 si indisponible */}
      <nav aria-label="Fil d'échelles géographiques" className="scale-breadcrumb">
        {SCALES.map((s, idx) => {
          const isLocked = s.id === "E3" && !activeZone.e3_available;
          const isCurrent = s.id === activeScale && !isLocked;
          return (
            <React.Fragment key={s.id}>
              <button
                type="button"
                className={[
                  "scale-step",
                  isCurrent ? "is-current" : "",
                  isLocked ? "is-locked" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                disabled={isLocked}
                onClick={() => onSelectScale(s.id)}
                aria-current={isCurrent ? "step" : undefined}
                title={
                  isLocked
                    ? `E3 non disponible : ${activeZone.e3_unavailable_reason ?? "aucun dossier vérifié"}`
                    : `${s.short} ${s.title}`
                }
              >
                <span className="scale-code">
                  {isLocked ? "🔒 " : ""}
                  {s.short}
                </span>
                <span className="scale-name">{s.title}</span>
              </button>
              {idx < SCALES.length - 1 && (
                <span className="scale-arrow" aria-hidden="true">
                  →
                </span>
              )}
            </React.Fragment>
          );
        })}
      </nav>

      {/* Section dédiée à l'échelle active */}
      <section className="scale-section" aria-live="polite">
        <h2 className="panel-title">
          {activeScale} — {activeZone.name}
        </h2>
        <div className="rp-case-study-cta">
          <button
            type="button"
            className="btn-primary btn-full"
            onClick={() => openCaseStudy(activeZone.id)}
          >
            📄 Ouvrir l'étude de cas complète (8 docs · 2 × A3)
          </button>
        </div>
        {docsFile && (
          <p className="hint">
            <strong>{docsFile.question}</strong> · Résolution : {docsFile.resolution}
          </p>
        )}

        {!activeZone.e3_available && (
          <p className="subtext">
            🔒 Palier E3 verrouillé pour {activeZone.name} : {activeZone.e3_unavailable_reason}
          </p>
        )}

        {loading && <p className="hint">Chargement des données d'échelle…</p>}

        {/* Bloc multiscalaire distinct selon E0 / E1 / E2 / E3 */}
        {!loading && docsFile && docsFile.available && (
          <ScaleSpecificBlock scale={activeScale} data={docsFile.scale_data} />
        )}

        {/* Frise chronologique des pièces avec filtre par type de preuve */}
        {!loading && docsFile && docsFile.available && (
          <>
            {docsFile.documents.length > 0 && (
              <div className="proof-filter-row" role="group" aria-label="Filtrer par niveau de preuve">
                {(["all", "declare", "rapporte", "contexte", "modelise"] as const).map((pf) => (
                  <button
                    key={pf}
                    type="button"
                    className={proofFilter === pf ? "chip-btn active" : "chip-btn"}
                    onClick={() => setProofFilter(pf)}
                    aria-pressed={proofFilter === pf}
                  >
                    {pf === "all" ? "Tous" : pf}
                  </button>
                ))}
              </div>
            )}

            <ol className="doc-timeline">
              {filteredDocs.map((doc) => (
                <li key={doc.id} className="doc-card">
                  <div className="doc-date-pill">{doc.date}</div>
                  <div className="doc-card-head">
                    <a href={doc.url} target="_blank" rel="noopener noreferrer">
                      {doc.title}
                    </a>
                    <ProofBadge proof={doc.proof} />
                  </div>
                  <p className="doc-summary">{doc.summary}</p>
                  <p className="subtext">
                    {doc.publisher} · langue : {doc.language}
                    {doc.verified_date ? ` · vérifié le ${doc.verified_date}` : ""}
                  </p>
                </li>
              ))}
              {filteredDocs.length === 0 && (
                <li className="hint">Aucun document pour ce filtre de preuve.</li>
              )}
            </ol>
          </>
        )}
      </section>

      {/* Contexte territorial : pastille dépliable + photo datacenter + graphiques SVG */}
      {context && (
        <section className="context-box" aria-label="Contexte climatique, hydrique et paysager">
          <div className="section-head-row">
            <h3>Contexte territorial</h3>
            <button
              type="button"
              className="context-pill-btn"
              onClick={() => setContextWarnOpen((v) => !v)}
              aria-expanded={contextWarnOpen}
            >
              Contexte ≠ effet {contextWarnOpen ? "▴" : "▾"}
            </button>
          </div>
          {contextWarnOpen && (
            <p className="callout callout-info" role="note">
              {cleanDisclaimer}
            </p>
          )}

          {/* Photo réelle du site + ouverture de la visionneuse d'analyse paysagère, ou indisponibilité expliquée */}
          {context.media && context.media.available && context.media.url && (
            <figure className="context-photo-card">
              <div className="photo-head">
                <span className="badge badge-ok">
                  {context.media.view_type === "aerienne"
                    ? "Photo aérienne réelle"
                    : "Photo réelle du site"}
                </span>
                <span className="subtext">{context.media.date}</span>
              </div>
              {!imgFailed ? (
                <button
                  type="button"
                  className="photo-thumb-btn"
                  onClick={() => setLandscapeOpen(true)}
                  aria-label={`Ouvrir l'analyse paysagère interactive de ${activeZone.name}`}
                >
                  <img
                    src={context.media.url}
                    alt={context.media.caption ?? activeZone.name}
                    loading="lazy"
                    className="context-photo-img"
                    onError={() => setImgFailed(true)}
                  />
                </button>
              ) : (
                <div className="photo-fallback">
                  Image externe bloquée par le réseau du poste —{" "}
                  <a href={context.media.source_url} target="_blank" rel="noopener noreferrer">
                    ouvrir sur Wikimedia Commons
                  </a>
                </div>
              )}
              <figcaption className="photo-caption">
                {context.media.caption}
              </figcaption>
              <div className="photo-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setLandscapeOpen(true)}
                >
                  Analyser le paysage ({context.media.annotations?.length ?? 0} repères interactifs)
                </button>
              </div>
            </figure>
          )}

          {context.media && !context.media.available && (
            <div className="context-photo-unavailable" role="note">
              <div className="photo-head">
                <span className="badge badge-neutral">Photo locale non disponible</span>
              </div>
              <p className="subtext">{context.media.unavailable_reason}</p>
            </div>
          )}

          {landscapeOpen && context.media && context.media.available && (
            <LandscapeModal
              zoneName={activeZone.name}
              media={context.media}
              onClose={() => setLandscapeOpen(false)}
            />
          )}

          <ClimateAndWaterCharts context={context} />
          <p className="hint">{context.basin_notes}</p>
        </section>
      )}

      {/* Repères comparatifs (usages numériques et repères quotidiens) */}
      <EquivalentsPanel equivalents={equivalents} weighted={weighted} />

      {/* Barre empilée de variance */}
      <VarianceStackedBar
        shares={variance}
        activeFactor={activeFactorFilter}
        onSelectFactor={setActiveFactorFilter}
      />

      {/* Petits multiples de comparaison de 2 à 3 zones */}
      <ZoneComparisonChart
        zones={zones}
        selectedIds={compareZoneIds}
        perZone={perZone}
        onChangeSelected={setCompareZoneIds}
      />
    </aside>
  );
};
