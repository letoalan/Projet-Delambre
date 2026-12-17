import React, { useEffect, useRef, useState } from "react";
import { useDelambreStore } from "../store";
import { CaseStudyMap, type CaseStudyMapHandle } from "./CaseStudyMap";

interface CaseStudySummary {
  number: number;
  zone_id: string;
  title: string;
  doc_count: number;
  scales: string[];
}

interface CaseStudyTable {
  caption?: string;
  rows: string[][];
}

interface CaseStudyDoc {
  num: number;
  title: string;
  scale: string;
  actor: string;
  note?: string;
  table?: CaseStudyTable;
  paragraphs: string[];
  source: string;
}

interface CaseStudyLayout {
  map_height_px: number;
  map_height_mm: number;
  print_font_pt: number;
  sheet2_font_pt: number;
  sheet1_cols: string;
}

interface CaseStudyDetail {
  number: number;
  zone_id: string;
  title: string;
  subtitle: string;
  default_zoom: number;
  coordinates: [number, number];
  layout?: CaseStudyLayout;
  documents: CaseStudyDoc[];
}

interface MapSnapshot {
  dataUrl: string | null;
  zoom: number;
  center: [number, number];
  basemapLabel: string;
  attribution: string;
}

interface Props {
  zoneId: string | null;
  onSelectCase: (zoneId: string | null) => void;
  onOpenOnGlobe: (zoneId: string) => void;
}

const BASE = import.meta.env.BASE_URL ?? "/";

const SCALE_FILTERS = ["ALL", "E0", "E1", "E2", "E3"] as const;
type ScaleFilter = (typeof SCALE_FILTERS)[number];

function matchesScale(docScale: string, filter: ScaleFilter): boolean {
  if (filter === "ALL") return true;
  return docScale.toUpperCase().includes(filter);
}

function renderSourceWithLinks(source: string): React.ReactNode {
  const urlRegex = /(https?:\/\/[^\s)»]+)/g;
  const parts = source.split(urlRegex);
  return parts.map((part, idx) => {
    if (/^https?:\/\//.test(part)) {
      const cleanUrl = part.replace(/[.,;]+$/, "");
      const trailing = part.slice(cleanUrl.length);
      return (
        <React.Fragment key={idx}>
          <a href={cleanUrl} target="_blank" rel="noopener noreferrer" className="cs-source-link">
            {cleanUrl}
          </a>
          {trailing}
        </React.Fragment>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

const DocCard: React.FC<{ doc: CaseStudyDoc; dimmed: boolean }> = ({ doc, dimmed }) => (
  <article className={dimmed ? "cs-doc-card cs-doc-filtered-out" : "cs-doc-card"}>
    <header className="cs-doc-head">
      <div className="cs-doc-head-top">
        <span className="cs-doc-num">Doc. {doc.num}</span>
        <span className="cs-doc-scale-badge">{doc.scale}</span>
      </div>
      <h3 className="cs-doc-title">{doc.title}</h3>
      <p className="cs-doc-actor">{doc.actor}</p>
    </header>

    {doc.note && <p className="cs-doc-note">{doc.note}</p>}

    {doc.table && doc.table.rows.length > 0 && (
      <div className="cs-table-wrap">
        <table className="cs-table">
          {doc.table.caption && <caption>{doc.table.caption}</caption>}
          <thead>
            <tr>
              {doc.table.rows[0].map((cell, ci) => (
                <th key={ci} scope="col">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {doc.table.rows.slice(1).map((row, ri) => (
              <tr key={ri}>
                {row.map((cell, ci) => (
                  <td key={ci}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}

    <div className="cs-doc-body">
      {doc.paragraphs.map((p, idx) => (
        <p key={idx}>{p}</p>
      ))}
    </div>

    <footer className="cs-doc-source">
      <strong>Source :</strong> {renderSourceWithLinks(doc.source)}
    </footer>
  </article>
);

export const CaseStudyPage: React.FC<Props> = ({ zoneId, onSelectCase, onOpenOnGlobe }) => {
  const { basemap, setBasemap } = useDelambreStore();
  const [indexList, setIndexList] = useState<CaseStudySummary[]>([]);
  const [detail, setDetail] = useState<CaseStudyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scaleFilter, setScaleFilter] = useState<ScaleFilter>("ALL");
  const [printSnapshot, setPrintSnapshot] = useState<MapSnapshot | null>(null);
  const [freezeNotice, setFreezeNotice] = useState<string | null>(null);

  const mapHandleRef = useRef<CaseStudyMapHandle | null>(null);

  // Charger l'index des 10 études de cas
  useEffect(() => {
    let cancelled = false;
    fetch(`${BASE}case-studies/index.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`Index introuvable (HTTP ${res.status})`);
        return res.json();
      })
      .then((json: { cases: CaseStudySummary[] }) => {
        if (!cancelled) {
          setIndexList(json.cases ?? []);
          if (!zoneId) setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : String(err));
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Charger le détail d'une étude de cas
  useEffect(() => {
    if (!zoneId) {
      setDetail(null);
      setPrintSnapshot(null);
      setScaleFilter("ALL");
      if (indexList.length > 0) setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    setPrintSnapshot(null);
    setScaleFilter("ALL");

    fetch(`${BASE}case-studies/${zoneId}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`Étude de cas « ${zoneId} » introuvable (HTTP ${res.status})`);
        return res.json();
      })
      .then((json: CaseStudyDetail) => {
        if (!cancelled) {
          setDetail(json);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : String(err));
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [zoneId, indexList.length]);

  const handleFreezeMap = () => {
    const snap = mapHandleRef.current?.captureSnapshot();
    if (!snap) return;
    setPrintSnapshot(snap);
    setFreezeNotice(
      `Carte figée : ${snap.basemapLabel} · zoom ${snap.zoom.toFixed(1)} (${snap.center[1]}°N, ${snap.center[0]}°E)`
    );
    window.setTimeout(() => setFreezeNotice(null), 5000);
  };

  const handlePrintA3 = () => {
    const snap = mapHandleRef.current?.captureSnapshot();
    if (snap) {
      setPrintSnapshot(snap);
    }
    // Laisser un cycle de rendu pour monter l'image figée avant window.print()
    requestAnimationFrame(() => {
      window.setTimeout(() => {
        window.print();
      }, 120);
    });
  };

  if (loading) {
    return (
      <section className="cs-container" aria-busy="true">
        <p className="hint">Chargement des études de cas…</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="cs-container" role="alert">
        <div className="callout callout-warn">
          <strong>Erreur :</strong> {error}
        </div>
        <button type="button" className="btn-ghost" onClick={() => onSelectCase(null)}>
          ← Retour à l'index des études de cas
        </button>
      </section>
    );
  }

  // =========================================================================
  // VUE INDEX : grille futuriste des 10 études de cas
  // =========================================================================
  if (!zoneId || !detail) {
    return (
      <section className="cs-container cs-index" aria-label="Index des 10 études de cas">
        <header className="cs-index-header">
          <div>
            <span className="cs-kicker">Géographie Seconde · Ressources pédagogiques</span>
            <h2>Dix études de cas multiscalaires (E0 → E3)</h2>
            <p className="hint">
              Chaque dossier associe une carte interactive (4 tuiles au choix), 8 documents sourcés
              convertis en système métrique et un export imprimable en <strong>2 × A3 paysage</strong>{" "}
              avec carte figée au zoom et à la tuile sélectionnés.
            </p>
          </div>
        </header>

        <div className="cs-index-grid">
          {indexList.map((item) => (
            <article key={item.zone_id} className="cs-index-card">
              <div className="cs-index-card-top">
                <span className="cs-index-num">{String(item.number).padStart(2, "0")}</span>
                <div className="cs-scale-pills">
                  {item.scales.map((sc) => (
                    <span key={sc} className="cs-scale-pill">
                      {sc}
                    </span>
                  ))}
                </div>
              </div>
              <h3>{item.title.replace(/^Les centres de données\s*:\s*/i, "")}</h3>
              <p className="subtext">
                {item.doc_count} documents sourcés · unités métriques · export 2 × A3
              </p>
              <div className="cs-index-card-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onSelectCase(item.zone_id)}
                >
                  Ouvrir l'étude de cas →
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => onOpenOnGlobe(item.zone_id)}
                >
                  🌍 Globe
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  }

  // =========================================================================
  // VUE DÉDIÉE D'UNE ÉTUDE DE CAS (2 FEUILLES A3 PAYSAGE)
  // =========================================================================
  const docs = detail.documents;
  const doc1 = docs[0];
  const doc2 = docs[1];
  const doc3 = docs[2];
  const doc4 = docs[3];
  const doc5 = docs[4];
  const doc6 = docs[5];
  const doc7 = docs[6];
  const doc8 = docs[7];
  const shortTitle = detail.title.replace(/^Les centres de données\s*:\s*/i, "");
  const layout: CaseStudyLayout = detail.layout ?? {
    map_height_px: 460,
    map_height_mm: 138,
    print_font_pt: 9.0,
    sheet2_font_pt: 9.6,
    sheet1_cols: "1.06fr 1.06fr 1fr",
  };
  const pageVars = {
    "--cs-map-h-px": `${layout.map_height_px}px`,
    "--cs-map-h-mm": `${layout.map_height_mm}mm`,
    "--cs-print-font-pt": `${layout.print_font_pt}pt`,
    "--cs-s2-font-pt": `${layout.sheet2_font_pt}pt`,
    "--cs-s1-cols": layout.sheet1_cols,
  } as React.CSSProperties;

  return (
    <section
      className="cs-container cs-page"
      style={pageVars}
      aria-label={`Étude de cas n°${detail.number}`}
    >
      {/* Barre d'outils écran (masquée à l'impression) */}
      <div className="cs-toolbar" role="toolbar" aria-label="Actions sur l'étude de cas">
        <div className="cs-toolbar-left">
          <button type="button" className="btn-ghost" onClick={() => onSelectCase(null)}>
            ← 10 études
          </button>

          <label className="cs-select-wrap">
            <span className="sr-only">Changer d'étude de cas</span>
            <select
              className="cs-select"
              value={detail.zone_id}
              onChange={(e) => onSelectCase(e.target.value)}
            >
              {indexList.map((item) => (
                <option key={item.zone_id} value={item.zone_id}>
                  {String(item.number).padStart(2, "0")}.{" "}
                  {item.title.replace(/^Les centres de données\s*:\s*/i, "")}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="btn-ghost"
            onClick={() => onOpenOnGlobe(detail.zone_id)}
          >
            🌍 Voir sur le globe
          </button>
        </div>

        <div className="cs-toolbar-right">
          <button
            type="button"
            className="btn-ghost"
            onClick={handleFreezeMap}
            title="Capture le cadrage, le zoom et la tuile actuels pour l'impression 2 × A3"
          >
            📸 Figer la carte
          </button>
          <button type="button" className="btn-primary" onClick={handlePrintA3}>
            🖨️ Imprimer / Exporter en 2 × A3
          </button>
        </div>
      </div>

      {freezeNotice && (
        <div className="cs-freeze-banner" role="status">
          ✓ {freezeNotice}
        </div>
      )}

      {/* Filtre multiscalaire écran (tous les 8 documents restent imprimés en 2 × A3) */}
      <div className="cs-filters" role="group" aria-label="Filtrer les documents par échelle">
        <span className="subtext">Filtrer à l'écran :</span>
        {SCALE_FILTERS.map((sc) => (
          <button
            key={sc}
            type="button"
            className={scaleFilter === sc ? "chip-btn active" : "chip-btn"}
            onClick={() => setScaleFilter(sc)}
            aria-pressed={scaleFilter === sc}
          >
            {sc === "ALL" ? `Toutes (${docs.length})` : sc}
          </button>
        ))}
        <span className="cs-print-hint">
          Astuce : zoomez et choisissez votre tuile sur la carte avant de cliquer sur « Imprimer / Exporter en 2 × A3 » (format A3 paysage, thème clair économique).
        </span>
      </div>

      {/* =================================================================
          FEUILLE 1 A3 PAYSAGE : Carte panoramique (2 col.) + Docs 1–2 dessous + Docs 3–4 à droite
          ================================================================= */}
      <div className="cs-sheet cs-sheet-1">
        <header className="cs-sheet-header">
          <div className="cs-sheet-title-row">
            <span className="cs-sheet-badge">Étude de cas n°{detail.number} · Feuille 1/2</span>
            <span className="cs-sheet-metric-tag">Unités converties en système métrique</span>
          </div>
          <h2>{detail.title}</h2>
          <p className="cs-sheet-subtitle">{detail.subtitle}</p>
        </header>

        <div className="cs-sheet1-grid">
          {/* Grande carte panoramique sur les colonnes 1 et 2 */}
          <div className="cs-hero-map-slot">
            <div className="screen-only-map">
              <CaseStudyMap
                ref={mapHandleRef}
                zoneName={detail.title}
                coordinates={detail.coordinates}
                defaultZoom={detail.default_zoom}
                basemap={basemap}
                onChangeBasemap={setBasemap}
              />
            </div>

            <figure className="print-map-figure">
              {printSnapshot?.dataUrl ? (
                <img
                  src={printSnapshot.dataUrl}
                  alt={`Carte figée de ${shortTitle} (${printSnapshot.basemapLabel}, zoom ${printSnapshot.zoom})`}
                  className="print-map-img"
                />
              ) : (
                <div className="print-map-fallback">
                  Carte de localisation : {shortTitle} ({detail.coordinates[1].toFixed(3)}°N,{" "}
                  {detail.coordinates[0].toFixed(3)}°E)
                </div>
              )}
              <figcaption className="print-map-caption">
                <strong>Repère cartographique (▲ N)</strong> —{" "}
                {printSnapshot
                  ? `${printSnapshot.basemapLabel} · zoom ${printSnapshot.zoom} · centre ${printSnapshot.center[1]}°N, ${printSnapshot.center[0]}°E · ${printSnapshot.attribution}`
                  : `${detail.coordinates[1].toFixed(3)}°N, ${detail.coordinates[0].toFixed(3)}°E`}
              </figcaption>
            </figure>
          </div>

          {/* Colonne 1 sous la carte : Doc 1 */}
          <div className="cs-s1-doc1">
            {doc1 && <DocCard doc={doc1} dimmed={!matchesScale(doc1.scale, scaleFilter)} />}
          </div>

          {/* Colonne 2 sous la carte : Doc 2 */}
          <div className="cs-s1-doc2">
            {doc2 && <DocCard doc={doc2} dimmed={!matchesScale(doc2.scale, scaleFilter)} />}
          </div>

          {/* Colonne 3 pleine hauteur : Docs 3 & 4 */}
          <div className="cs-col cs-s1-right-col">
            {doc3 && <DocCard doc={doc3} dimmed={!matchesScale(doc3.scale, scaleFilter)} />}
            {doc4 && <DocCard doc={doc4} dimmed={!matchesScale(doc4.scale, scaleFilter)} />}
          </div>
        </div>
      </div>

      {/* =================================================================
          FEUILLE 2 A3 PAYSAGE : Grille équilibrée 2 × 2 (Docs 5 à 8)
          ================================================================= */}
      <div className="cs-sheet cs-sheet-2">
        <header className="cs-sheet-header cs-sheet-header-compact">
          <div className="cs-sheet-title-row">
            <span className="cs-sheet-badge">Étude de cas n°{detail.number} · Feuille 2/2 (suite)</span>
            <span className="cs-sheet-metric-tag">Projet Delambre · Géographie Seconde</span>
          </div>
          <h2>{shortTitle} — documents complémentaires (5 à 8)</h2>
        </header>

        <div className="cs-sheet2-grid">
          <div className="cs-col">
            {doc5 && <DocCard doc={doc5} dimmed={!matchesScale(doc5.scale, scaleFilter)} />}
            {doc7 && <DocCard doc={doc7} dimmed={!matchesScale(doc7.scale, scaleFilter)} />}
          </div>
          <div className="cs-col">
            {doc6 && <DocCard doc={doc6} dimmed={!matchesScale(doc6.scale, scaleFilter)} />}
            {doc8 && <DocCard doc={doc8} dimmed={!matchesScale(doc8.scale, scaleFilter)} />}
          </div>
        </div>
      </div>
    </section>
  );
};
