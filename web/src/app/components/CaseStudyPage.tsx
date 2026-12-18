import React, { useEffect, useMemo, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import { computePrintPlan } from "../../core/printLayout";
import type { ZoneContext } from "../../core/schemas";
import { loadZoneContext } from "../../services/dataLoader";
import { useDelambreStore, type BasemapId } from "../store";
import { BASEMAP_OPTIONS, buildBasemapStyle } from "../../services/basemaps";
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
  sheet2_cols?: string;
}

interface CaseStudyGuidelines {
  question: string;
  analyse: string;
  qqcoqp: string;
  delambre_activity: string;
  proof_reminder: string;
  intro: {
    terms: string;
    reformulation: string;
    plan_part1: string;
    plan_part2: string;
  };
  conclusion: {
    description: string;
    explanation: string;
    opening: string;
  };
}

interface CaseStudyDetail {
  number: number;
  zone_id: string;
  title: string;
  subtitle: string;
  default_zoom: number;
  coordinates: [number, number];
  layout?: CaseStudyLayout;
  guidelines?: CaseStudyGuidelines;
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

const DEFAULT_LAYOUT: CaseStudyLayout = {
  map_height_px: 450,
  map_height_mm: 128,
  print_font_pt: 8.7,
  sheet2_font_pt: 8.6,
  sheet1_cols: "1.06fr 1.06fr 1fr",
  sheet2_cols: "1fr 1fr 1.18fr",
};

function buildPageVars(layout?: CaseStudyLayout): React.CSSProperties {
  const l = layout ?? DEFAULT_LAYOUT;
  return {
    "--cs-map-h-px": `${l.map_height_px}px`,
    "--cs-map-h-mm": `${l.map_height_mm}mm`,
    "--cs-print-font-pt": `${l.print_font_pt}pt`,
    "--cs-s2-font-pt": `${l.sheet2_font_pt}pt`,
    "--cs-s1-cols": l.sheet1_cols,
    "--cs-s2-cols": l.sheet2_cols ?? "1fr 1fr 1.18fr",
  } as React.CSSProperties;
}

async function captureAllMapsOffscreen(
  studies: CaseStudyDetail[],
  basemap: BasemapId,
  liveOverride: { zoneId: string; snapshot: MapSnapshot } | null,
  onProgress: (done: number, total: number) => void
): Promise<Array<{ detail: CaseStudyDetail; snapshot: MapSnapshot }>> {
  const opt = BASEMAP_OPTIONS.find((b) => b.id === basemap) ?? BASEMAP_OPTIONS[0];
  const results: Array<{ detail: CaseStudyDetail; snapshot: MapSnapshot }> = [];

  const host = document.createElement("div");
  host.style.position = "fixed";
  host.style.left = "-9999px";
  host.style.top = "0";
  host.style.width = "960px";
  host.style.height = "480px";
  host.style.pointerEvents = "none";
  host.style.visibility = "hidden";
  document.body.appendChild(host);

  let map: maplibregl.Map | null = null;
  try {
    map = new maplibregl.Map({
      container: host,
      style: buildBasemapStyle(basemap),
      center: studies[0]?.coordinates ?? [0, 20],
      zoom: studies[0]?.default_zoom ?? 8,
      attributionControl: false,
      interactive: false,
      canvasContextAttributes: { preserveDrawingBuffer: true },
    });

    await new Promise<void>((resolve) => {
      const timer = window.setTimeout(resolve, 4500);
      map!.once("style.load", () => {
        window.clearTimeout(timer);
        resolve();
      });
    });

    map.addSource("pin-src", {
      type: "geojson",
      data: { type: "FeatureCollection", features: [] },
    });
    map.addLayer({
      id: "pin-halo",
      type: "circle",
      source: "pin-src",
      paint: {
        "circle-radius": 11,
        "circle-color": "#38bdf8",
        "circle-opacity": 0.35,
        "circle-stroke-width": 2,
        "circle-stroke-color": "#0b1220",
      },
    });
    map.addLayer({
      id: "pin-dot",
      type: "circle",
      source: "pin-src",
      paint: {
        "circle-radius": 5,
        "circle-color": "#0284c7",
        "circle-stroke-width": 2,
        "circle-stroke-color": "#ffffff",
      },
    });

    for (let i = 0; i < studies.length; i++) {
      const cs = studies[i];
      if (liveOverride && liveOverride.zoneId === cs.zone_id && liveOverride.snapshot.dataUrl) {
        results.push({ detail: cs, snapshot: liveOverride.snapshot });
        onProgress(i + 1, studies.length);
        continue;
      }

      const src = map.getSource("pin-src") as maplibregl.GeoJSONSource | undefined;
      src?.setData({
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            geometry: { type: "Point", coordinates: cs.coordinates },
            properties: {},
          },
        ],
      });

      map.jumpTo({ center: cs.coordinates, zoom: cs.default_zoom, bearing: 0, pitch: 0 });
      await new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, 4000);
        map!.once("idle", () => {
          window.clearTimeout(timer);
          requestAnimationFrame(() => resolve());
        });
      });

      let dataUrl: string | null = null;
      try {
        dataUrl = map.getCanvas().toDataURL("image/png");
      } catch {
        dataUrl = null;
      }

      results.push({
        detail: cs,
        snapshot: {
          dataUrl,
          zoom: Number(cs.default_zoom.toFixed(1)),
          center: [Number(cs.coordinates[0].toFixed(4)), Number(cs.coordinates[1].toFixed(4))],
          basemapLabel: opt.label,
          attribution: opt.attribution,
        },
      });
      onProgress(i + 1, studies.length);
    }
  } finally {
    map?.remove();
    host.remove();
  }

  return results;
}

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
  <article
    id={`cs-doc-${doc.num}`}
    className={dimmed ? "cs-doc-card cs-doc-filtered-out" : "cs-doc-card"}
  >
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

const LandscapeCard: React.FC<{
  zoneTitle: string;
  media: NonNullable<ZoneContext["media"]>;
}> = ({ zoneTitle, media }) => {
  if (!media.available || !media.url) return null;
  const annotations = media.annotations ?? [];
  return (
    <figure className="cs-landscape-card" aria-label={`Analyse paysagère : ${zoneTitle}`}>
      <div className="cs-landscape-head">
        <span className="cs-doc-num">Paysage</span>
        <span className="cs-doc-scale-badge">
          {media.view_type === "aerienne" ? "Vue aérienne" : "Vue au sol"} · {media.date ?? ""}
        </span>
      </div>
      <div className="cs-landscape-stage">
        <img src={media.url} alt={media.caption ?? zoneTitle} className="cs-landscape-img" />
        {annotations.map((ann, idx) => (
          <span
            key={ann.id}
            className="cs-landscape-pin"
            style={{ left: `${ann.x_pct}%`, top: `${ann.y_pct}%` }}
            title={`${idx + 1}. ${ann.label}`}
          >
            {idx + 1}
          </span>
        ))}
      </div>
      <figcaption className="cs-landscape-caption">
        <p className="cs-landscape-title">
          <strong>{media.caption}</strong>
        </p>
        {annotations.length > 0 && (
          <ol className="cs-landscape-clues">
            {annotations.map((ann) => (
              <li key={ann.id}>
                <strong>{ann.label} :</strong> {ann.clue_prompt}
              </li>
            ))}
          </ol>
        )}
        <p className="cs-landscape-credit">
          Crédit : {media.credit} ({media.license})
        </p>
      </figcaption>
    </figure>
  );
};

const GuidelinesPanel: React.FC<{ guidelines?: CaseStudyGuidelines }> = ({ guidelines }) => {
  if (!guidelines) return null;
  return (
    <aside className="cs-guide-card" aria-label="Consignes guidées de l'étude de cas">
      <header className="cs-guide-head">
        <span className="cs-guide-badge">Consignes guidées · Élève</span>
        <h3>Démarche, activité Delambre &amp; rédaction</h3>
      </header>

      <div className="cs-guide-step">
        <h4>1. Analyser le sujet &amp; 2. Prélever les informations (QQCOQP)</h4>
        <p>{guidelines.analyse}</p>
        <p>{guidelines.qqcoqp}</p>
      </div>

      <div className="cs-guide-step cs-guide-delambre">
        <h4>3. Activité sur le site Delambre</h4>
        <p>{guidelines.delambre_activity}</p>
        <p className="cs-guide-proof">{guidelines.proof_reminder}</p>
      </div>

      <div className="cs-guide-step">
        <h4>4. Rédiger l'introduction</h4>
        <table className="cs-guide-table">
          <tbody>
            <tr>
              <th scope="row">Explication des termes</th>
              <td>
                <p>{guidelines.intro.terms}</p>
                <div className="cs-write-zone" aria-hidden="true" />
              </td>
            </tr>
            <tr>
              <th scope="row">Reformulation du sujet</th>
              <td>
                <p>{guidelines.intro.reformulation}</p>
                <div className="cs-write-zone" aria-hidden="true" />
              </td>
            </tr>
            <tr>
              <th scope="row">Annonce du plan</th>
              <td>
                <p>{guidelines.intro.plan_part1}</p>
                <p>{guidelines.intro.plan_part2}</p>
                <div className="cs-write-zone" aria-hidden="true" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="cs-guide-step">
        <h4>5. Rédiger la conclusion</h4>
        <table className="cs-guide-table">
          <tbody>
            <tr>
              <th scope="row">Bilan : description</th>
              <td>
                <p>{guidelines.conclusion.description}</p>
                <div className="cs-write-zone" aria-hidden="true" />
              </td>
            </tr>
            <tr>
              <th scope="row">Bilan : explication</th>
              <td>
                <p>{guidelines.conclusion.explanation}</p>
                <div className="cs-write-zone" aria-hidden="true" />
              </td>
            </tr>
            <tr>
              <th scope="row">Ouverture</th>
              <td>
                <p>{guidelines.conclusion.opening}</p>
                <div className="cs-write-zone" aria-hidden="true" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </aside>
  );
};

const BulkPrintBundle: React.FC<{
  items: Array<{ detail: CaseStudyDetail; snapshot: MapSnapshot }>;
}> = ({ items }) => (
  <div className="cs-bulk-print-root" aria-hidden="true">
    {items.map(({ detail, snapshot }, idx) => {
      const docs = detail.documents;
      const shortTitle = detail.title.replace(/^Les centres de données\s*:\s*/i, "");
      return (
        <div
          key={detail.zone_id}
          className={idx > 0 ? "cs-bulk-study cs-bulk-break" : "cs-bulk-study"}
          style={buildPageVars(detail.layout)}
        >
          <div className="cs-sheet cs-sheet-1">
            <header className="cs-sheet-header">
              <div className="cs-sheet-title-row">
                <span className="cs-sheet-badge">
                  Étude de cas n°{detail.number} / 10 · Feuille 1/2
                </span>
                <span className="cs-sheet-metric-tag">Unités converties en système métrique</span>
              </div>
              <h2>{detail.title}</h2>
              <p className="cs-sheet-subtitle">{detail.subtitle}</p>
              {detail.guidelines && (
                <p className="cs-question-banner">
                  <strong>Problématique :</strong> {detail.guidelines.question}
                </p>
              )}
            </header>

            <div className="cs-sheet1-grid">
              <div className="cs-hero-map-slot">
                <figure className="print-map-figure">
                  {snapshot.dataUrl ? (
                    <img
                      src={snapshot.dataUrl}
                      alt={`Carte figée de ${shortTitle}`}
                      className="print-map-img"
                    />
                  ) : (
                    <div className="print-map-fallback">
                      Carte : {shortTitle} ({detail.coordinates[1].toFixed(3)}°N,{" "}
                      {detail.coordinates[0].toFixed(3)}°E)
                    </div>
                  )}
                  <figcaption className="print-map-caption">
                    <strong>Repère cartographique (▲ N)</strong> — {snapshot.basemapLabel} · zoom{" "}
                    {snapshot.zoom} · centre {snapshot.center[1]}°N, {snapshot.center[0]}°E ·{" "}
                    {snapshot.attribution}
                  </figcaption>
                </figure>
              </div>
              <div className="cs-s1-doc1">{docs[0] && <DocCard doc={docs[0]} dimmed={false} />}</div>
              <div className="cs-s1-doc2">{docs[1] && <DocCard doc={docs[1]} dimmed={false} />}</div>
              <div className="cs-col cs-s1-right-col">
                {docs[2] && <DocCard doc={docs[2]} dimmed={false} />}
                {docs[3] && <DocCard doc={docs[3]} dimmed={false} />}
              </div>
            </div>
          </div>

          <div className="cs-sheet cs-sheet-2">
            <header className="cs-sheet-header cs-sheet-header-compact">
              <div className="cs-sheet-title-row">
                <span className="cs-sheet-badge">
                  Étude de cas n°{detail.number} / 10 · Feuille 2/2 (suite)
                </span>
                <span className="cs-sheet-metric-tag">Projet Delambre · Géographie Seconde</span>
              </div>
              <h2>{shortTitle} — documents complémentaires (5 à 8)</h2>
            </header>

            <div className="cs-sheet2-grid">
              <div className="cs-col">
                {docs[4] && <DocCard doc={docs[4]} dimmed={false} />}
                {docs[5] && <DocCard doc={docs[5]} dimmed={false} />}
              </div>
              <div className="cs-col">
                {docs[6] && <DocCard doc={docs[6]} dimmed={false} />}
                {docs[7] && <DocCard doc={docs[7]} dimmed={false} />}
              </div>
              <div className="cs-col">
                <GuidelinesPanel guidelines={detail.guidelines} />
              </div>
            </div>
          </div>
        </div>
      );
    })}
  </div>
);

export const CaseStudyPage: React.FC<Props> = ({ zoneId, onSelectCase, onOpenOnGlobe }) => {
  const { basemap, setBasemap } = useDelambreStore();
  const [indexList, setIndexList] = useState<CaseStudySummary[]>([]);
  const [detail, setDetail] = useState<CaseStudyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scaleFilter, setScaleFilter] = useState<ScaleFilter>("ALL");
  const [mobileSection, setMobileSection] = useState<"map" | "docs" | "guide">("map");
  const [printSnapshot, setPrintSnapshot] = useState<MapSnapshot | null>(null);
  const [freezeNotice, setFreezeNotice] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState<string | null>(null);
  const [bulkItems, setBulkItems] = useState<Array<{
    detail: CaseStudyDetail;
    snapshot: MapSnapshot;
  }> | null>(null);

  // Mode Enseignant : sélection des documents cibles + 2e carte + photo paysage + éditeur de sujet
  const [teacherOpen, setTeacherOpen] = useState(false);
  const [selectedDocNums, setSelectedDocNums] = useState<number[]>([]);
  const [includeMap, setIncludeMap] = useState(true);
  const [includeSecondMap, setIncludeSecondMap] = useState(false);
  const [secondBasemap, setSecondBasemap] = useState<BasemapId>("osm");
  const [printSnapshot2, setPrintSnapshot2] = useState<MapSnapshot | null>(null);
  const [includeLandscape, setIncludeLandscape] = useState(false);
  const [zoneContext, setZoneContext] = useState<ZoneContext | null>(null);
  const [includeGuidelines, setIncludeGuidelines] = useState(true);
  const [customGuidelines, setCustomGuidelines] = useState<CaseStudyGuidelines | undefined>(undefined);

  const mapHandleRef = useRef<CaseStudyMapHandle | null>(null);
  const map2HandleRef = useRef<CaseStudyMapHandle | null>(null);

  // Nettoyer le bundle d'impression des 10 études après la fermeture de la boîte d'impression
  useEffect(() => {
    const onAfterPrint = () => {
      setBulkItems(null);
      setBulkBusy(null);
    };
    window.addEventListener("afterprint", onAfterPrint);
    return () => window.removeEventListener("afterprint", onAfterPrint);
  }, []);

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
    setPrintSnapshot2(null);
    setScaleFilter("ALL");
    setMobileSection("map");
    setZoneContext(null);

    Promise.all([
      fetch(`${BASE}case-studies/${zoneId}.json`).then((res) => {
        if (!res.ok) throw new Error(`Étude de cas « ${zoneId} » introuvable (HTTP ${res.status})`);
        return res.json() as Promise<CaseStudyDetail>;
      }),
      loadZoneContext(zoneId).catch(() => null),
    ])
      .then(([json, ctx]) => {
        if (!cancelled) {
          setDetail(json);
          setZoneContext(ctx);
          setSelectedDocNums(json.documents.map((d) => d.num));
          setIncludeMap(true);
          setIncludeSecondMap(false);
          setSecondBasemap(basemap === "osm" ? "esri_hybrid" : "osm");
          setIncludeLandscape(false);
          setIncludeGuidelines(Boolean(json.guidelines));
          setCustomGuidelines(json.guidelines);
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
    const snap2 = includeSecondMap ? map2HandleRef.current?.captureSnapshot() : null;
    if (snap) setPrintSnapshot(snap);
    if (snap2) setPrintSnapshot2(snap2);
    if (!snap && !snap2) return;
    const msg1 = snap
      ? `Carte 1 : ${snap.basemapLabel} · zoom ${snap.zoom.toFixed(1)}`
      : "";
    const msg2 = snap2
      ? ` · Carte 2 : ${snap2.basemapLabel} · zoom ${snap2.zoom.toFixed(1)}`
      : "";
    setFreezeNotice(`Carte(s) figée(s) — ${msg1}${msg2}`);
    window.setTimeout(() => setFreezeNotice(null), 5000);
  };

  const handlePrintA3 = () => {
    setBulkItems(null);
    const snap = mapHandleRef.current?.captureSnapshot();
    const snap2 = includeSecondMap ? map2HandleRef.current?.captureSnapshot() : null;
    if (snap) setPrintSnapshot(snap);
    if (snap2) setPrintSnapshot2(snap2);
    // Laisser un cycle de rendu pour monter la ou les images figées avant window.print()
    requestAnimationFrame(() => {
      window.setTimeout(() => {
        window.print();
      }, 140);
    });
  };

  const handlePrintAll10A3 = async () => {
    if (bulkBusy || indexList.length === 0) return;
    setBulkBusy("Chargement des 10 études…");
    try {
      const allDetails = await Promise.all(
        indexList.map((item) =>
          fetch(`${BASE}case-studies/${item.zone_id}.json`).then((r) => {
            if (!r.ok) throw new Error(`Échec chargement ${item.zone_id}`);
            return r.json() as Promise<CaseStudyDetail>;
          })
        )
      );
      allDetails.sort((a, b) => a.number - b.number);

      const liveSnap = detail ? mapHandleRef.current?.captureSnapshot() ?? null : null;
      const liveOverride = detail && liveSnap ? { zoneId: detail.zone_id, snapshot: liveSnap } : null;

      setBulkBusy("Capture des cartes (0/10)…");
      const captured = await captureAllMapsOffscreen(
        allDetails,
        basemap,
        liveOverride,
        (done, total) => setBulkBusy(`Capture des cartes (${done}/${total})…`)
      );

      setBulkItems(captured);
      setBulkBusy("Ouverture de l'export PDF (20 × A3)…");
      requestAnimationFrame(() => {
        window.setTimeout(() => {
          window.print();
          setBulkBusy(null);
        }, 180);
      });
    } catch (err) {
      setBulkBusy(null);
      setFreezeNotice(
        `Erreur lors de l'export des 10 études : ${err instanceof Error ? err.message : String(err)}`
      );
    }
  };

  const activeDocs = useMemo(() => {
    if (!detail) return [];
    return detail.documents.filter((d) => selectedDocNums.includes(d.num));
  }, [detail, selectedDocNums]);

  const effectiveGuidelines = customGuidelines ?? detail?.guidelines;

  const hasLandscapePhoto = Boolean(zoneContext?.media?.available && zoneContext.media.url);

  const printPlan = useMemo(
    () =>
      computePrintPlan({
        docs: activeDocs,
        includeMap,
        includeSecondMap,
        includeLandscape: includeLandscape && hasLandscapePhoto,
        includeGuidelines: includeGuidelines && Boolean(effectiveGuidelines),
        questionLength: effectiveGuidelines?.question.length ?? 0,
      }),
    [activeDocs, includeMap, includeSecondMap, includeLandscape, hasLandscapePhoto, includeGuidelines, effectiveGuidelines]
  );

  const toggleDocNum = (num: number) => {
    setSelectedDocNums((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const resetTeacherEdits = () => {
    if (!detail) return;
    setSelectedDocNums(detail.documents.map((d) => d.num));
    setIncludeMap(true);
    setIncludeSecondMap(false);
    setIncludeLandscape(false);
    setIncludeGuidelines(Boolean(detail.guidelines));
    setCustomGuidelines(detail.guidelines);
  };

  const updateGuidelineField = (patch: Partial<CaseStudyGuidelines>) => {
    setCustomGuidelines((prev) => {
      const base = prev ?? detail?.guidelines;
      if (!base) return prev;
      return { ...base, ...patch };
    });
  };

  const updateIntroField = (patch: Partial<CaseStudyGuidelines["intro"]>) => {
    setCustomGuidelines((prev) => {
      const base = prev ?? detail?.guidelines;
      if (!base) return prev;
      return { ...base, intro: { ...base.intro, ...patch } };
    });
  };

  const updateConclusionField = (patch: Partial<CaseStudyGuidelines["conclusion"]>) => {
    setCustomGuidelines((prev) => {
      const base = prev ?? detail?.guidelines;
      if (!base) return prev;
      return { ...base, conclusion: { ...base.conclusion, ...patch } };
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
      <section
        className={
          bulkItems ? "cs-container cs-index is-bulk-printing" : "cs-container cs-index"
        }
        aria-label="Index des 10 études de cas"
      >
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
          <div className="cs-index-header-actions">
            <button
              type="button"
              className="btn-primary"
              disabled={Boolean(bulkBusy)}
              onClick={handlePrintAll10A3}
            >
              {bulkBusy ?? "📚 Exporter les 10 études en PDF (20 × A3)"}
            </button>
          </div>
        </header>

        {bulkItems && <BulkPrintBundle items={bulkItems} />}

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
  // VUE DÉDIÉE D'UNE ÉTUDE DE CAS (1 × A3 OU 2 × A3 DYNAMIQUE)
  // =========================================================================
  const docs = activeDocs;
  const shortTitle = detail.title.replace(/^Les centres de données\s*:\s*/i, "");
  const dynamicVars = {
    "--cs-map-h-px": `${detail.layout?.map_height_px ?? 450}px`,
    "--cs-map-h-mm": `${printPlan.sheet1.mapHeightMm}mm`,
    "--cs-extra-vis-mm": `${printPlan.extraVisualHeightMm}mm`,
    "--cs-print-font-pt": `${printPlan.sheet1.fontPt}pt`,
    "--cs-s2-font-pt": `${printPlan.sheet2.fontPt}pt`,
    "--cs-s1-cols": printPlan.sheet1.colsTemplate,
    "--cs-s2-cols": printPlan.sheet2.colsTemplate,
    "--cs-guide-font-pt": `${printPlan.guideFontPt}pt`,
    "--cs-write-zone-mm": `${printPlan.writeZoneMm}mm`,
  } as React.CSSProperties;

  const isCustomised =
    activeDocs.length !== detail.documents.length ||
    !includeMap ||
    includeSecondMap ||
    includeLandscape ||
    includeGuidelines !== Boolean(detail.guidelines) ||
    customGuidelines?.question !== detail.guidelines?.question;

  const secondMapBlock = includeSecondMap ? (
    <div className="cs-extra-map-card">
      <div className="cs-landscape-head">
        <span className="cs-doc-num">Carte 2</span>
        <span className="cs-doc-scale-badge">Changement d'échelle / autre tuile</span>
      </div>
      <div className="screen-only-map cs-second-map-wrap">
        <CaseStudyMap
          ref={map2HandleRef}
          zoneName={`${detail.title} (carte 2)`}
          coordinates={detail.coordinates}
          defaultZoom={Math.max(4, detail.default_zoom - 3)}
          basemap={secondBasemap}
          onChangeBasemap={setSecondBasemap}
        />
      </div>
      <figure className="print-map-figure">
        {printSnapshot2?.dataUrl ? (
          <img
            src={printSnapshot2.dataUrl}
            alt={`Carte 2 figée de ${shortTitle}`}
            className="print-extra-map-img"
          />
        ) : (
          <div className="print-map-fallback">
            Carte 2 : {shortTitle} ({detail.coordinates[1].toFixed(3)}°N,{" "}
            {detail.coordinates[0].toFixed(3)}°E)
          </div>
        )}
        <figcaption className="print-map-caption">
          <strong>Carte 2 (▲ N)</strong> —{" "}
          {printSnapshot2
            ? `${printSnapshot2.basemapLabel} · zoom ${printSnapshot2.zoom} · ${printSnapshot2.attribution}`
            : "Cadrage secondaire"}
        </figcaption>
      </figure>
    </div>
  ) : null;

  const landscapeBlock =
    includeLandscape && hasLandscapePhoto && zoneContext?.media ? (
      <LandscapeCard zoneTitle={shortTitle} media={zoneContext.media} />
    ) : null;

  const s1Col1Docs = printPlan.sheet1.col1.map((i) => docs[i]).filter(Boolean);
  const s1Col2Docs = printPlan.sheet1.col2.map((i) => docs[i]).filter(Boolean);
  const s1Col3Docs = printPlan.sheet1.col3.map((i) => docs[i]).filter(Boolean);
  const s2Col1Docs = printPlan.sheet2.col1.map((i) => docs[i]).filter(Boolean);
  const s2Col2Docs = printPlan.sheet2.col2.map((i) => docs[i]).filter(Boolean);
  const s2Col3Docs = printPlan.sheet2.col3.map((i) => docs[i]).filter(Boolean);

  return (
    <section
      className={[
        "cs-container",
        "cs-page",
        `cs-mobile-sec-${mobileSection}`,
        printPlan.pageCount === 1 ? "cs-single-a3" : "",
        !includeMap ? "cs-no-map" : "",
        bulkItems ? "is-bulk-printing" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={dynamicVars}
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
            className={teacherOpen || isCustomised ? "btn-ghost is-accent" : "btn-ghost"}
            onClick={() => setTeacherOpen((v) => !v)}
            aria-expanded={teacherOpen}
            title="Choisir les documents à imprimer et modifier le sujet (mode enseignant)"
          >
            ✏️ Personnaliser{isCustomised ? ` (${docs.length}/8)` : ""}
          </button>
          <button
            type="button"
            className="btn-ghost cs-desktop-tool"
            disabled={Boolean(bulkBusy)}
            onClick={handlePrintAll10A3}
            title="Capture les 10 cartes avec la tuile sélectionnée et génère le PDF complet (20 pages A3 paysage)"
          >
            {bulkBusy ?? "📚 Exporter en PDF les 10 études"}
          </button>
          <button
            type="button"
            className="btn-ghost cs-desktop-tool"
            onClick={handleFreezeMap}
            title="Capture le cadrage, le zoom et la tuile actuels pour l'impression A3"
          >
            📸 Figer la carte
          </button>
          <button type="button" className="btn-primary" onClick={handlePrintA3}>
            🖨️ <span className="cs-print-btn-long">Imprimer / Exporter en </span>
            {printPlan.pageCount} × A3
          </button>
        </div>
      </div>

      {/* Panneau Enseignant : sélection des documents + éditeur de sujet + plan A3 dynamique */}
      {teacherOpen && (
        <section className="cs-teacher-panel" aria-label="Personnalisation enseignant du dossier A3">
          <div className="cs-teacher-top">
            <div>
              <span className="cs-guide-badge">Mode enseignant · Édition &amp; mise en page auto</span>
              <h3>Composer la fiche à imprimer ({printPlan.pageCount} × A3 paysage)</h3>
            </div>
            <div className="cs-teacher-plan-pill" role="status">
              📐 {printPlan.summary}
            </div>
          </div>

          <div className="cs-teacher-grid">
            {/* Colonne gauche : sélection des documents + carte + consignes */}
            <div className="cs-teacher-block">
              <div className="cs-teacher-block-head">
                <h4>1. Choisir les blocs et documents ({docs.length} / {detail.documents.length})</h4>
                <div className="cs-teacher-quick-btns">
                  <button
                    type="button"
                    className="chip-btn"
                    onClick={() => setSelectedDocNums(detail.documents.map((d) => d.num))}
                  >
                    Tous (8)
                  </button>
                  <button
                    type="button"
                    className="chip-btn"
                    onClick={() => setSelectedDocNums(detail.documents.slice(0, 4).map((d) => d.num))}
                  >
                    4 docs (1 × A3)
                  </button>
                  <button type="button" className="chip-btn" onClick={resetTeacherEdits}>
                    ↺ Réinitialiser
                  </button>
                </div>
              </div>

              <div className="cs-teacher-toggles">
                <label className="cs-check-pill">
                  <input
                    type="checkbox"
                    checked={includeMap}
                    onChange={(e) => setIncludeMap(e.target.checked)}
                  />
                  <span>🗺️ Inclure la carte principale</span>
                </label>
                <label className="cs-check-pill">
                  <input
                    type="checkbox"
                    checked={includeSecondMap}
                    onChange={(e) => setIncludeSecondMap(e.target.checked)}
                  />
                  <span>🗺️ Ajouter une carte supplémentaire</span>
                </label>
                <label
                  className={hasLandscapePhoto ? "cs-check-pill" : "cs-check-pill is-disabled"}
                  title={
                    hasLandscapePhoto
                      ? "Ajoute la photo réelle annotée issue de l'interface Globe 3D"
                      : "Aucune photographie locale vérifiée disponible pour cette zone"
                  }
                >
                  <input
                    type="checkbox"
                    disabled={!hasLandscapePhoto}
                    checked={includeLandscape && hasLandscapePhoto}
                    onChange={(e) => setIncludeLandscape(e.target.checked)}
                  />
                  <span>
                    📷 Paysage (photo Globe 3D)
                    {!hasLandscapePhoto ? " — indisponible" : ""}
                  </span>
                </label>
                {effectiveGuidelines && (
                  <label className="cs-check-pill">
                    <input
                      type="checkbox"
                      checked={includeGuidelines}
                      onChange={(e) => setIncludeGuidelines(e.target.checked)}
                    />
                    <span>✏️ Inclure les consignes guidées</span>
                  </label>
                )}
              </div>

              <div className="cs-doc-checklist">
                {detail.documents.map((d) => {
                  const checked = selectedDocNums.includes(d.num);
                  return (
                    <label
                      key={d.num}
                      className={checked ? "cs-doc-check is-checked" : "cs-doc-check"}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleDocNum(d.num)}
                      />
                      <span className="cs-doc-check-num">Doc. {d.num}</span>
                      <span className="cs-doc-check-title">{d.title}</span>
                      <span className="cs-doc-scale-badge">{d.scale}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Colonne droite : éditeur de texte du sujet et des consignes */}
            {effectiveGuidelines && (
              <div className="cs-teacher-block">
                <div className="cs-teacher-block-head">
                  <h4>2. Éditeur de texte du sujet &amp; des consignes</h4>
                  <button
                    type="button"
                    className="chip-btn"
                    onClick={() => setCustomGuidelines(detail.guidelines)}
                  >
                    ↺ Texte d'origine
                  </button>
                </div>

                <label className="cs-editor-field">
                  <span>Problématique / Sujet affiché en tête de fiche :</span>
                  <textarea
                    rows={3}
                    className="cs-textarea"
                    value={effectiveGuidelines.question}
                    onChange={(e) => updateGuidelineField({ question: e.target.value })}
                  />
                </label>

                <details className="cs-editor-more">
                  <summary>Modifier aussi les consignes guidées (activité, termes, plan, ouverture)</summary>
                  <div className="cs-editor-subfields">
                    <label className="cs-editor-field">
                      <span>Activité sur le site Delambre :</span>
                      <textarea
                        rows={2}
                        className="cs-textarea"
                        value={effectiveGuidelines.delambre_activity}
                        onChange={(e) => updateGuidelineField({ delambre_activity: e.target.value })}
                      />
                    </label>
                    <label className="cs-editor-field">
                      <span>Termes du sujet à définir :</span>
                      <input
                        type="text"
                        className="cs-text-input"
                        value={effectiveGuidelines.intro.terms}
                        onChange={(e) => updateIntroField({ terms: e.target.value })}
                      />
                    </label>
                    <label className="cs-editor-field">
                      <span>Annonce du plan — Partie I :</span>
                      <input
                        type="text"
                        className="cs-text-input"
                        value={effectiveGuidelines.intro.plan_part1}
                        onChange={(e) => updateIntroField({ plan_part1: e.target.value })}
                      />
                    </label>
                    <label className="cs-editor-field">
                      <span>Annonce du plan — Partie II :</span>
                      <input
                        type="text"
                        className="cs-text-input"
                        value={effectiveGuidelines.intro.plan_part2}
                        onChange={(e) => updateIntroField({ plan_part2: e.target.value })}
                      />
                    </label>
                    <label className="cs-editor-field">
                      <span>Piste d'ouverture (conclusion) :</span>
                      <input
                        type="text"
                        className="cs-text-input"
                        value={effectiveGuidelines.conclusion.opening}
                        onChange={(e) => updateConclusionField({ opening: e.target.value })}
                      />
                    </label>
                  </div>
                </details>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Onglets dédiés smartphone (<= 820px) : Carte / 8 Docs / Consignes */}
      <nav className="cs-mobile-tabs" aria-label="Sections de l'étude de cas (mobile)">
        <button
          type="button"
          className={mobileSection === "map" ? "cs-mtab-btn active" : "cs-mtab-btn"}
          aria-pressed={mobileSection === "map"}
          onClick={() => setMobileSection("map")}
        >
          🗺️ Carte
        </button>
        <button
          type="button"
          className={mobileSection === "docs" ? "cs-mtab-btn active" : "cs-mtab-btn"}
          aria-pressed={mobileSection === "docs"}
          onClick={() => setMobileSection("docs")}
        >
          📄 Docs ({docs.length})
        </button>
        <button
          type="button"
          className={mobileSection === "guide" ? "cs-mtab-btn active" : "cs-mtab-btn"}
          aria-pressed={mobileSection === "guide"}
          onClick={() => setMobileSection("guide")}
        >
          ✏️ Consignes
        </button>
      </nav>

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

      {/* Accès rapide aux 8 documents sur smartphone */}
      <div className="cs-mobile-doc-jump" aria-label="Aller rapidement à un document">
        {docs.map((d) => (
          <a key={d.num} href={`#cs-doc-${d.num}`} className="cs-jump-pill">
            Doc {d.num}
          </a>
        ))}
      </div>

      {/* =================================================================
          FEUILLE 1 A3 PAYSAGE (1/1 ou 1/2 selon l'algorithme d'optimisation)
          ================================================================= */}
      <div className="cs-sheet cs-sheet-1">
        <header className="cs-sheet-header">
          <div className="cs-sheet-title-row">
            <span className="cs-sheet-badge">
              Étude de cas n°{detail.number} · Feuille 1/{printPlan.pageCount}
            </span>
            <span className="cs-sheet-metric-tag">Unités converties en système métrique</span>
          </div>
          <h2>{detail.title}</h2>
          <p className="cs-sheet-subtitle">{detail.subtitle}</p>
          {effectiveGuidelines && (
            <p className="cs-question-banner">
              <strong>Problématique :</strong> {effectiveGuidelines.question}
            </p>
          )}
        </header>

        <div className="cs-sheet1-grid">
          {includeMap && (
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
          )}

          {(s1Col1Docs.length > 0 || printPlan.secondMapPlacement === "sheet1") && (
            <div className="cs-col cs-s1-doc1">
              {s1Col1Docs.map((d) => (
                <DocCard key={d.num} doc={d} dimmed={!matchesScale(d.scale, scaleFilter)} />
              ))}
              {printPlan.secondMapPlacement === "sheet1" && secondMapBlock}
            </div>
          )}

          {(s1Col2Docs.length > 0 || printPlan.landscapePlacement === "sheet1") && (
            <div className="cs-col cs-s1-doc2">
              {s1Col2Docs.map((d) => (
                <DocCard key={d.num} doc={d} dimmed={!matchesScale(d.scale, scaleFilter)} />
              ))}
              {printPlan.landscapePlacement === "sheet1" && landscapeBlock}
            </div>
          )}

          {(s1Col3Docs.length > 0 || printPlan.guidelinesOnSheet1) && (
            <div
              className={
                printPlan.guidelinesOnSheet1
                  ? "cs-col cs-s1-right-col cs-s2-guide-col"
                  : "cs-col cs-s1-right-col"
              }
            >
              {s1Col3Docs.map((d) => (
                <DocCard key={d.num} doc={d} dimmed={!matchesScale(d.scale, scaleFilter)} />
              ))}
              {printPlan.guidelinesOnSheet1 && (
                <GuidelinesPanel guidelines={effectiveGuidelines} />
              )}
            </div>
          )}
        </div>
      </div>

      {/* =================================================================
          FEUILLE 2 A3 PAYSAGE (rendue uniquement si pageCount === 2)
          ================================================================= */}
      {printPlan.pageCount === 2 && (
        <div className="cs-sheet cs-sheet-2">
          <header className="cs-sheet-header cs-sheet-header-compact">
            <div className="cs-sheet-title-row">
              <span className="cs-sheet-badge">Étude de cas n°{detail.number} · Feuille 2/2 (suite)</span>
              <span className="cs-sheet-metric-tag">Projet Delambre · Géographie Seconde</span>
            </div>
            <h2>{shortTitle} — documents complémentaires &amp; consignes</h2>
          </header>

          <div className="cs-sheet2-grid">
            {(s2Col1Docs.length > 0 || printPlan.secondMapPlacement === "sheet2") && (
              <div className="cs-col cs-s2-docs-col">
                {printPlan.secondMapPlacement === "sheet2" && secondMapBlock}
                {s2Col1Docs.map((d) => (
                  <DocCard key={d.num} doc={d} dimmed={!matchesScale(d.scale, scaleFilter)} />
                ))}
              </div>
            )}
            {(s2Col2Docs.length > 0 || printPlan.landscapePlacement === "sheet2") && (
              <div className="cs-col cs-s2-docs-col">
                {printPlan.landscapePlacement === "sheet2" && landscapeBlock}
                {s2Col2Docs.map((d) => (
                  <DocCard key={d.num} doc={d} dimmed={!matchesScale(d.scale, scaleFilter)} />
                ))}
              </div>
            )}
            {s2Col3Docs.length > 0 && !printPlan.sheet2.hasGuidelines && (
              <div className="cs-col cs-s2-docs-col">
                {s2Col3Docs.map((d) => (
                  <DocCard key={d.num} doc={d} dimmed={!matchesScale(d.scale, scaleFilter)} />
                ))}
              </div>
            )}
            {printPlan.sheet2.hasGuidelines && (
              <div className="cs-col cs-s2-guide-col">
                <GuidelinesPanel guidelines={effectiveGuidelines} />
              </div>
            )}
          </div>
        </div>
      )}
      {bulkItems && <BulkPrintBundle items={bulkItems} />}
    </section>
  );
};
