import React, { useCallback, useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { formatRange, type ZoneCalculation } from "../../core/calc";
import type { ScaleId, Zone } from "../../core/schemas";
import { useDelambreStore } from "../store";
import { BASEMAP_OPTIONS, buildBasemapStyle } from "../../services/basemaps";
import { ProofBadge, RangeBarChart } from "./Charts";

interface Props {
  zones: Zone[];
  perZone: Record<string, ZoneCalculation>;
  weights: Record<string, number>;
  activeZone: Zone;
  activeScale: ScaleId;
  onSelectZone: (zoneId: string) => void;
}

const SCALE_ZOOM: Record<ScaleId, number> = {
  E0: 2.0,
  E1: 4.5,
  E2: 8.5,
  E3: 12.2,
};

const SCALE_LABELS: Record<ScaleId, string> = {
  E0: "E0 Monde",
  E1: "E1 Réseau",
  E2: "E2 Cluster",
  E3: "E3 Site",
};

function getResponsiveZoom(scale: ScaleId, stageW: number, stageH: number): number {
  if (scale !== "E0") return SCALE_ZOOM[scale];
  const minDim = Math.max(260, Math.min(stageW, stageH));
  const raw = Math.log2((minDim * 0.72) / 155);
  return Math.round(Math.max(0.75, Math.min(2.45, raw)) * 100) / 100;
}

function getCardPadding(stageW: number, cardVisible: boolean): maplibregl.PaddingOptions {
  if (!cardVisible || stageW < 640) {
    return { top: 12, bottom: 20, left: 0, right: 0 };
  }
  const padRight = stageW < 920 ? 110 : 140;
  return { top: 12, bottom: 20, left: 0, right: padRight };
}

function buildZonesGeoJson(
  zones: Zone[],
  weights: Record<string, number>,
  activeZoneId: string
): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: zones.map((z) => {
      const w = weights[z.id] ?? 0;
      return {
        type: "Feature",
        geometry: {
          type: "Point",
          coordinates: z.coordinates,
        },
        properties: {
          id: z.id,
          name: z.name,
          weight: w,
          haloRadius: 10 + w * 28,
          isActive: z.id === activeZoneId ? 1 : 0,
          estimated: z.estimated_zone_warning ? 1 : 0,
        },
      };
    }),
  };
}

export const GlobeView: React.FC<Props> = ({
  zones,
  perZone,
  weights,
  activeZone,
  activeScale,
  onSelectZone,
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<Map<string, maplibregl.Marker>>(new Map());
  const savedCameraRef = useRef<{
    center: [number, number];
    zoom: number;
    bearing: number;
    pitch: number;
  } | null>(null);

  const [mapVersion, setMapVersion] = useState(0);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [cardOpen, setCardOpen] = useState(true);
  const [sheetExpanded, setSheetExpanded] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const [showImageryInput, setShowImageryInput] = useState(false);
  const [layersMenuOpen, setLayersMenuOpen] = useState(false);
  const [markerScreen, setMarkerScreen] = useState<{ x: number; y: number } | null>(null);
  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({ w: 800, h: 600 });

  const {
    reducedMotion,
    basemap,
    setBasemap,
    externalImageryUrl,
    setExternalImageryUrl,
    pinnedZoneId,
    togglePinZone,
    weightMode,
    setMobileTab,
    openCaseStudy,
  } = useDelambreStore();

  const updateProjectionCoords = useCallback(() => {
    const map = mapRef.current;
    const wrapper = wrapperRef.current;
    if (!map || !wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    setStageSize((prev) =>
      Math.abs(prev.w - rect.width) < 0.5 && Math.abs(prev.h - rect.height) < 0.5
        ? prev
        : { w: rect.width, h: rect.height }
    );

    const commitPoint = (next: { x: number; y: number } | null) => {
      setMarkerScreen((prev) => {
        if (next === null) return prev === null ? prev : null;
        if (prev && Math.abs(prev.x - next.x) < 0.5 && Math.abs(prev.y - next.y) < 0.5) {
          return prev;
        }
        return next;
      });
    };

    // Priorité à la position réelle du marqueur HTML (toujours synchronisée avec le globe 3D)
    const activeMarker = markersRef.current.get(activeZone.id);
    if (activeMarker) {
      const markerEl = activeMarker.getElement();
      const style = window.getComputedStyle(markerEl);
      if (style.opacity === "0" || style.visibility === "hidden" || style.display === "none") {
        commitPoint(null);
        return;
      }
      const dotEl = markerEl.querySelector(".map-marker-dot") ?? markerEl;
      const dotRect = dotEl.getBoundingClientRect();
      if (dotRect.width > 0 && dotRect.height > 0) {
        commitPoint({
          x: dotRect.left + dotRect.width / 2 - rect.left,
          y: dotRect.top + dotRect.height / 2 - rect.top,
        });
        return;
      }
    }

    const pt = map.project(activeZone.coordinates);
    commitPoint({ x: pt.x, y: pt.y });
  }, [activeZone.id, activeZone.coordinates]);

  // Initialisation MapLibre + contrôles (zoom décalé, échelle graphique)
  useEffect(() => {
    if (!containerRef.current) return;
    const cam = savedCameraRef.current;
    const initRect = wrapperRef.current?.getBoundingClientRect();
    const initZoom = getResponsiveZoom(
      activeScale,
      initRect?.width ?? 900,
      initRect?.height ?? 650
    );
    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: containerRef.current,
        style: buildBasemapStyle(basemap, externalImageryUrl),
        center: cam ? cam.center : activeZone.coordinates,
        zoom: cam ? cam.zoom : initZoom,
        bearing: cam ? cam.bearing : 0,
        pitch: cam ? cam.pitch : 0,
        attributionControl: false,
      });
    } catch (err) {
      setWebglError(
        err instanceof Error
          ? err.message
          : "WebGL indisponible sur ce poste : utilisez la vue Tableau accessible."
      );
      return;
    }

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-left");
    map.addControl(new maplibregl.ScaleControl({ maxWidth: 120, unit: "metric" }), "bottom-left");

    map.on("style.load", () => {
      try {
        map.setProjection({
          type: activeScale === "E2" || activeScale === "E3" ? "mercator" : "globe",
        });
      } catch {
        // Repli silencieux si globe indisponible
      }

      map.addSource("delambre-zones", {
        type: "geojson",
        data: buildZonesGeoJson(zones, weights, activeZone.id),
      });

      map.addLayer({
        id: "zones-halo",
        type: "circle",
        source: "delambre-zones",
        paint: {
          "circle-radius": ["get", "haloRadius"],
          "circle-color": ["case", ["==", ["get", "estimated"], 1], "#E69F00", "#56B4E9"],
          "circle-opacity": 0.28,
          "circle-stroke-width": 1.5,
          "circle-stroke-color": "#e2e8f0",
        },
      });

      // Compteur strictement croissant : garantit la ré-attache des marqueurs et du trait de rappel
      // même si style.load se déclenche de façon synchrone au changement de tuile
      setMapVersion((v) => v + 1);
    });

    mapRef.current = map;
    return () => {
      const c = map.getCenter();
      savedCameraRef.current = {
        center: [c.lng, c.lat],
        zoom: map.getZoom(),
        bearing: map.getBearing(),
        pitch: map.getPitch(),
      };
      markersRef.current.forEach((m) => m.remove());
      markersRef.current.clear();
      map.remove();
      mapRef.current = null;
    };
  }, [basemap, externalImageryUrl]);

  // Marqueurs HTML permanents avec libellé visible + focus clavier (Entrée / Échap)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || mapVersion === 0) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current.clear();

    for (const z of zones) {
      const w = weights[z.id] ?? 0;
      const isActive = z.id === activeZone.id;
      const el = document.createElement("button");
      el.type = "button";
      el.className = [
        "map-marker",
        isActive ? "is-active" : "",
        w > 0 ? "is-candidate" : "",
        z.estimated_zone_warning ? "is-estimated" : "",
      ]
        .filter(Boolean)
        .join(" ");
      el.setAttribute(
        "aria-label",
        `${z.name} (${Math.round(w * 100)} %)${z.estimated_zone_warning ? " — zone estimée" : ""}`
      );
      el.setAttribute("aria-pressed", String(isActive));

      const dot = document.createElement("span");
      dot.className = "map-marker-dot";
      const label = document.createElement("span");
      label.className = "map-marker-label";
      label.textContent = z.name.split(" / ")[0].split(" (")[0];

      el.appendChild(dot);
      el.appendChild(label);

      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        onSelectZone(z.id);
        setCardOpen(true);
      });
      el.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          onSelectZone(z.id);
          setCardOpen(true);
        } else if (ev.key === "Escape") {
          setCardOpen(false);
        }
      });

      const marker = new maplibregl.Marker({ element: el, anchor: "left" })
        .setLngLat(z.coordinates)
        .addTo(map);
      markersRef.current.set(z.id, marker);
    }

    const raf = requestAnimationFrame(updateProjectionCoords);
    return () => cancelAnimationFrame(raf);
  }, [zones, weights, activeZone.id, mapVersion, onSelectZone, updateProjectionCoords]);

  // Mise à jour du GeoJSON des halos
  useEffect(() => {
    const map = mapRef.current;
    if (!map || mapVersion === 0) return;
    const src = map.getSource("delambre-zones") as maplibregl.GeoJSONSource | undefined;
    if (src) {
      src.setData(buildZonesGeoJson(zones, weights, activeZone.id));
    }
  }, [zones, weights, activeZone.id, mapVersion]);

  // Suivi continu du trait de rappel sur toute interaction caméra / redimensionnement / changement de tuile
  useEffect(() => {
    const map = mapRef.current;
    if (!map || mapVersion === 0) return;

    const onSync = () => updateProjectionCoords();
    map.on("move", onSync);
    map.on("moveend", onSync);
    map.on("zoom", onSync);
    map.on("rotate", onSync);
    map.on("pitch", onSync);
    map.on("resize", onSync);
    map.on("render", onSync);

    const observer =
      typeof ResizeObserver !== "undefined" && wrapperRef.current
        ? new ResizeObserver(() => {
            map.resize();
            updateProjectionCoords();
          })
        : null;
    if (observer && wrapperRef.current) {
      observer.observe(wrapperRef.current);
    }

    const raf = requestAnimationFrame(updateProjectionCoords);
    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      map.off("move", onSync);
      map.off("moveend", onSync);
      map.off("zoom", onSync);
      map.off("rotate", onSync);
      map.off("pitch", onSync);
      map.off("resize", onSync);
      map.off("render", onSync);
    };
  }, [mapVersion, updateProjectionCoords]);

  // Vol orchestré + bascule Globe <-> Mercator uniquement lors d'un changement de zone ou d'échelle
  const lastFlyKeyRef = useRef<string | null>(null);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || mapVersion === 0) return;
    const flyKey = `${activeZone.id}::${activeScale}`;
    if (lastFlyKeyRef.current === flyKey) return;
    lastFlyKeyRef.current = flyKey;

    const projectionType = activeScale === "E2" || activeScale === "E3" ? "mercator" : "globe";
    try {
      map.setProjection({ type: projectionType });
    } catch {
      // ignore
    }
    const rect = wrapperRef.current?.getBoundingClientRect();
    const w = rect?.width ?? stageSize.w;
    const h = rect?.height ?? stageSize.h;
    const targetZoom = getResponsiveZoom(activeScale, w, h);
    const padding = getCardPadding(w, true);
    setCardOpen(true);
    if (reducedMotion) {
      map.jumpTo({ center: activeZone.coordinates, zoom: targetZoom, padding });
    } else {
      map.flyTo({
        center: activeZone.coordinates,
        zoom: targetZoom,
        padding,
        duration: 750,
        essential: false,
      });
    }
    requestAnimationFrame(updateProjectionCoords);
  }, [activeZone.id, activeZone.coordinates, activeScale, reducedMotion, mapVersion, updateProjectionCoords]);

  // Touche Échap globale pour fermer la fiche flottante
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCardOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const activeCalc = perZone[activeZone.id];
  const pinnedZone = pinnedZoneId && pinnedZoneId !== activeZone.id
    ? zones.find((z) => z.id === pinnedZoneId) ?? null
    : null;
  const pinnedCalc = pinnedZone ? perZone[pinnedZone.id] : null;

  const weightPct = Math.round((weights[activeZone.id] ?? 0) * 100);
  const weightSourceLabel =
    weightMode === "manual" ? "Scénario manuel (hypothèse)" : "Pondération sourcée · 2026-12-12";

  // Placement automatique anti-collision adapté aux écrans 13–14" et grands écrans
  const isNarrow = stageSize.w < 640;
  const isCompactStage = stageSize.w < 860 || stageSize.h < 680;
  const cardWidth = stageSize.w < 820 ? 278 : stageSize.w < 1020 ? 305 : 335;
  const maxCardHeight = Math.max(220, stageSize.h - 90);
  const estCardHeight = Math.min(maxCardHeight, isCompactStage ? 345 : 410);
  const preferLeft = markerScreen ? markerScreen.x > stageSize.w * 0.54 : false;
  const cardLeft = preferLeft
    ? 14
    : Math.max(14, stageSize.w - cardWidth - 14);
  const cardTop = Math.max(
    52,
    Math.min(
      stageSize.h - estCardHeight - 36,
      markerScreen ? markerScreen.y - estCardHeight / 2 : 56
    )
  );
  const anchorX = preferLeft ? cardLeft + cardWidth : cardLeft;
  const anchorY = cardTop + 38;

  return (
    <div ref={wrapperRef} className={reducedMotion ? "globe-wrapper no-motion" : "globe-wrapper"}>
      {webglError ? (
        <div className="callout callout-warn" role="alert">
          <strong>Globe 3D indisponible :</strong> {webglError}
        </div>
      ) : (
        <div
          ref={containerRef}
          className="globe-canvas"
          role="region"
          aria-label="Globe interactif des 10 zones d'inférence"
        />
      )}

      {/* §1.4 — Indicateur du Nord + sélecteur de couches (icône superposition de layers) */}
      <div className="map-top-right-controls">
        <div className="map-north-badge" aria-label="Orientation : Nord vers le haut" title="Nord">
          <span aria-hidden="true">▲</span> N
        </div>

        <div className="layer-switcher-wrap">
          <button
            type="button"
            className={layersMenuOpen ? "layer-switcher-btn active" : "layer-switcher-btn"}
            onClick={() => setLayersMenuOpen((v) => !v)}
            aria-expanded={layersMenuOpen}
            aria-label="Choisir le fond de carte (couches)"
            title="Changer de fond de carte"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polygon points="12 2 2 7 12 12 22 7 12 2" />
              <polyline points="2 12 12 17 22 12" />
              <polyline points="2 17 12 22 22 17" />
            </svg>
          </button>

          {layersMenuOpen && (
            <div className="layer-switcher-menu" role="radiogroup" aria-label="Fonds de carte disponibles">
              <div className="layer-menu-title">Fonds de carte</div>
              {BASEMAP_OPTIONS.map((opt) => {
                const selected = !externalImageryUrl.trim() && basemap === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={selected ? "layer-opt-btn active" : "layer-opt-btn"}
                    onClick={() => {
                      setExternalImageryUrl("");
                      setBasemap(opt.id);
                      setLayersMenuOpen(false);
                    }}
                  >
                    <strong>{opt.label}</strong>
                    <span className="subtext">{opt.description}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* §1.1 — Trait de rappel SVG reliant le marqueur actif à la fiche flottante */}
      {cardOpen && !isNarrow && markerScreen && (
        <svg className="leader-svg" aria-hidden="true">
          <line
            x1={markerScreen.x}
            y1={markerScreen.y}
            x2={anchorX}
            y2={anchorY}
            stroke="#fbbf24"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
          <circle cx={markerScreen.x} cy={markerScreen.y} r="4" fill="#fbbf24" />
        </svg>
      )}

      {/* Fiche épinglée réduite en second plan (§1.1) */}
      {pinnedZone && pinnedCalc && (
        <aside className="pinned-mini-card" aria-label={`Fiche épinglée : ${pinnedZone.name}`}>
          <div className="pinned-head">
            <strong>📌 {pinnedZone.name}</strong>
            <button
              type="button"
              className="link-btn"
              onClick={() => togglePinZone(pinnedZone.id)}
              aria-label={`Détacher ${pinnedZone.name}`}
            >
              Détacher
            </button>
          </div>
          <div className="subtext">
            Énergie : {formatRange(pinnedCalc.energyWh, "Wh")} · CO₂ :{" "}
            {formatRange(pinnedCalc.co2G, "gCO₂eq")}
          </div>
        </aside>
      )}

      {/* §1.1 — Fiche flottante unique ancrée à la zone active (bottom sheet repliable sur smartphone) */}
      {cardOpen && (
        <aside
          className={
            isNarrow
              ? sheetExpanded
                ? "floating-infographic bottom-sheet is-expanded"
                : "floating-infographic bottom-sheet is-collapsed"
              : "floating-infographic"
          }
          style={
            isNarrow
              ? undefined
              : {
                  left: `${cardLeft}px`,
                  top: `${cardTop}px`,
                  width: `${cardWidth}px`,
                  maxHeight: `${maxCardHeight}px`,
                }
          }
          aria-live="polite"
          aria-label={`Fiche d'estimation pour ${activeZone.name}`}
        >
          {isNarrow && (
            <button
              type="button"
              className="sheet-handle-btn"
              onClick={() => setSheetExpanded((v) => !v)}
              aria-expanded={sheetExpanded}
            >
              <span className="sheet-handle-bar" aria-hidden="true" />
              <span className="sheet-handle-label">
                {activeZone.name} · {SCALE_LABELS[activeScale]} —{" "}
                {sheetExpanded ? "Réduire ▾" : "Voir les fourchettes ▴"}
              </span>
            </button>
          )}

          {(!isNarrow || sheetExpanded) && (
            <>
              {/* 1. Nom de la zone et échelle */}
              <div className="info-head">
                <div>
                  <h3>
                    {activeZone.name} · {SCALE_LABELS[activeScale]}
                  </h3>
                  <p className="subtext">
                    {activeZone.country} · Réseau {activeZone.grid_zone}
                  </p>
                </div>
                <button
                  type="button"
                  className="icon-close-btn"
                  onClick={() => (isNarrow ? setSheetExpanded(false) : setCardOpen(false))}
                  aria-label="Fermer la fiche flottante (Échap)"
                  title="Fermer (Échap)"
                >
                  ✕
                </button>
              </div>

              {activeZone.estimated_zone_warning && (
                <p className="badge badge-warn">
                  {activeZone.warning_banner ?? "Zone estimée, fiabilité réduite"}
                </p>
              )}

              {/* 2. Trois barres de fourchette (énergie, CO₂, eau totale) */}
              {activeCalc && (
                <div className="floating-bars">
                  <RangeBarChart
                    label="Énergie (PUE inclus)"
                    interval={activeCalc.energyWh}
                    unit="Wh"
                    proof={activeCalc.proof}
                    compact
                  />
                  <RangeBarChart
                    label="CO₂ (location-based)"
                    interval={activeCalc.co2G}
                    unit="gCO₂eq"
                    proof={activeCalc.co2G ? activeCalc.proof : "non_determinable"}
                    missingReason={activeCalc.co2NonDeterminableReason}
                    compact
                  />
                  <RangeBarChart
                    label={`Eau totale (${activeCalc.waterBasis})`}
                    interval={activeCalc.waterTotalMl}
                    unit="mL"
                    proof={activeCalc.proof}
                    compact
                  />
                </div>
              )}

              {/* 3. Badge de preuve + 4. Ligne Zone probable — source · date */}
              <div className="floating-meta-row">
                <ProofBadge proof={activeCalc?.proof ?? "non_determinable"} />
                <span className="subtext">
                  Zone : probable ({weightPct} %) — {weightSourceLabel}
                </span>
              </div>

              {/* §1.2 — Carte ancrée « E3 non disponible : pourquoi » */}
              {!activeZone.e3_available && activeZone.e3_unavailable_reason && (
                <div className="e3-locked-note" role="note">
                  <strong>🔒 E3 non disponible :</strong> {activeZone.e3_unavailable_reason}
                </div>
              )}

              {/* 5. Boutons Sources, Épingler et lien direct Dossiers sur mobile */}
              <div className="floating-actions">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setShowSources((v) => !v)}
                  aria-expanded={showSources}
                >
                  {showSources ? "Masquer sources" : "Sources"}
                </button>
                <button
                  type="button"
                  className={pinnedZoneId === activeZone.id ? "btn-primary" : "btn-ghost"}
                  onClick={() => togglePinZone(activeZone.id)}
                  aria-pressed={pinnedZoneId === activeZone.id}
                >
                  {pinnedZoneId === activeZone.id ? "📌 Épinglée" : "Épingler"}
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => openCaseStudy(activeZone.id)}
                  title="Ouvrir l'étude de cas complète (8 documents + export 2 × A3)"
                >
                  📄 Étude de cas
                </button>
                {isNarrow && (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setMobileTab("docs")}
                  >
                    Dossiers →
                  </button>
                )}
              </div>

              {showSources && (
                <div className="sources-drawer">
                  <p className="subtext">
                    <strong>Méthode :</strong> fourchettes par intervalles (ML.ENERGY, EcoLogits, Ember
                    Yearly Electricity Data, littérature WUE/EWIF) · collecte 2026-12-12.
                  </p>
                  <p className="subtext">
                    <strong>Régions cloud rattachées :</strong> {activeZone.cloud_regions.join(", ")}
                  </p>
                </div>
              )}
            </>
          )}
        </aside>
      )}

      {!cardOpen && (
        <button
          type="button"
          className="reopen-card-btn"
          onClick={() => setCardOpen(true)}
        >
          Afficher la fiche ({activeZone.name})
        </button>
      )}

      {/* §1.4 — Barre permanente d'attribution, date d'image et imagerie externe */}
      <div className="map-attribution-bar" role="contentinfo" aria-label="Attribution cartographique">
        <span>
          {externalImageryUrl.trim()
            ? "Imagerie externe utilisateur"
            : BASEMAP_OPTIONS.find((b) => b.id === basemap)?.attribution ??
              "Sentinel-2 cloudless © EOX, CC BY-NC-SA · Image : 2021"}
        </span>
        <button
          type="button"
          className="link-btn"
          onClick={() => setShowImageryInput((v) => !v)}
        >
          {showImageryInput ? "Fermer" : "Imagerie externe"}
        </button>
        {showImageryInput && (
          <input
            aria-label="URL de tuiles raster externes"
            type="url"
            className="ext-imagery-input"
            placeholder="https://.../{z}/{x}/{y}.png?key=..."
            value={externalImageryUrl}
            onChange={(e) => setExternalImageryUrl(e.target.value)}
          />
        )}
      </div>
    </div>
  );
};
