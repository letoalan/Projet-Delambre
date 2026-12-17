import React, { useCallback, useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { formatRange, type ZoneCalculation } from "../../core/calc";
import type { ScaleId, Zone } from "../../core/schemas";
import { useDelambreStore, type BasemapId } from "../store";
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

const BASEMAP_OPTIONS: Array<{
  id: BasemapId;
  label: string;
  description: string;
  attribution: string;
}> = [
  {
    id: "sentinel2",
    label: "Sentinel-2 cloudless",
    description: "Satellite sans nuages (EOX 2021)",
    attribution: "Sentinel-2 cloudless © EOX, CC BY-NC-SA · Image : 2021",
  },
  {
    id: "esri_hybrid",
    label: "ESRI Imagerie + repères",
    description: "Satellite + limites admin., villes, fleuves et océans",
    attribution: "© Esri, Maxar, Earthstar Geographics, GEBCO, NOAA",
  },
  {
    id: "esri_street",
    label: "ESRI World Street Map",
    description: "Carte routière et topographique ESRI",
    attribution: "© Esri, HERE, Garmin, OpenStreetMap contributors",
  },
  {
    id: "osm",
    label: "OpenStreetMap (OSM)",
    description: "Carte libre collaborative OpenStreetMap",
    attribution: "© OpenStreetMap contributors (ODbL 1.0)",
  },
];

function buildMapStyle(basemap: BasemapId, externalUrl: string): maplibregl.StyleSpecification {
  if (externalUrl.trim()) {
    return {
      version: 8,
      sources: {
        "custom-raster": {
          type: "raster",
          tiles: [externalUrl.trim()],
          tileSize: 256,
          attribution: "Imagerie externe fournie par l'utilisateur",
        },
      },
      layers: [
        { id: "background", type: "background", paint: { "background-color": "#0e1726" } },
        { id: "custom-layer", type: "raster", source: "custom-raster", minzoom: 0, maxzoom: 18 },
      ],
    };
  }

  if (basemap === "esri_hybrid") {
    return {
      version: 8,
      sources: {
        "esri-imagery": {
          type: "raster",
          tiles: [
            "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          ],
          tileSize: 256,
          attribution: "© Esri, Maxar, Earthstar Geographics",
        },
        "esri-ocean-ref": {
          type: "raster",
          tiles: [
            "https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Reference/MapServer/tile/{z}/{y}/{x}",
          ],
          tileSize: 256,
          attribution: "© Esri, GEBCO, NOAA",
        },
        "esri-boundaries": {
          type: "raster",
          tiles: [
            "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
          ],
          tileSize: 256,
          attribution: "© Esri",
        },
      },
      layers: [
        { id: "background", type: "background", paint: { "background-color": "#0e1726" } },
        { id: "esri-imagery-layer", type: "raster", source: "esri-imagery", minzoom: 0, maxzoom: 18 },
        { id: "esri-ocean-ref-layer", type: "raster", source: "esri-ocean-ref", minzoom: 0, maxzoom: 13 },
        { id: "esri-boundaries-layer", type: "raster", source: "esri-boundaries", minzoom: 0, maxzoom: 18 },
      ],
    };
  }

  if (basemap === "esri_street") {
    return {
      version: 8,
      sources: {
        "esri-street": {
          type: "raster",
          tiles: [
            "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
          ],
          tileSize: 256,
          attribution: "© Esri, HERE, Garmin, OpenStreetMap contributors",
        },
      },
      layers: [
        { id: "background", type: "background", paint: { "background-color": "#0e1726" } },
        { id: "esri-street-layer", type: "raster", source: "esri-street", minzoom: 0, maxzoom: 18 },
      ],
    };
  }

  if (basemap === "osm") {
    return {
      version: 8,
      sources: {
        "osm-standard": {
          type: "raster",
          tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
          tileSize: 256,
          attribution: "© OpenStreetMap contributors (ODbL 1.0)",
        },
      },
      layers: [
        { id: "background", type: "background", paint: { "background-color": "#0e1726" } },
        { id: "osm-layer", type: "raster", source: "osm-standard", minzoom: 0, maxzoom: 19 },
      ],
    };
  }

  return {
    version: 8,
    sources: {
      "s2-cloudless": {
        type: "raster",
        tiles: [
          "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2021_3857/default/GoogleMapsCompatible/{z}/{y}/{x}.jpg",
        ],
        tileSize: 256,
        attribution: "Sentinel-2 cloudless © EOX, CC BY-NC-SA (2021)",
      },
    },
    layers: [
      {
        id: "background",
        type: "background",
        paint: { "background-color": "#0e1726" },
      },
      {
        id: "s2-layer",
        type: "raster",
        source: "s2-cloudless",
        minzoom: 0,
        maxzoom: 15,
      },
    ],
  };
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

  const [mapReady, setMapReady] = useState(false);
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
    setStageSize({ w: rect.width, h: rect.height });
    const pt = map.project(activeZone.coordinates);
    setMarkerScreen({ x: pt.x, y: pt.y });
  }, [activeZone.coordinates]);

  // Initialisation MapLibre + contrôles (zoom décalé, échelle graphique)
  useEffect(() => {
    if (!containerRef.current) return;
    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: containerRef.current,
        style: buildMapStyle(basemap, externalImageryUrl),
        center: activeZone.coordinates,
        zoom: SCALE_ZOOM[activeScale],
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

      setMapReady(true);
    });

    mapRef.current = map;
    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current.clear();
      setMapReady(false);
      map.remove();
      mapRef.current = null;
    };
  }, [basemap, externalImageryUrl]);

  // Marqueurs HTML permanents avec libellé visible + focus clavier (Entrée / Échap)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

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
  }, [zones, weights, activeZone.id, mapReady, onSelectZone]);

  // Mise à jour du GeoJSON des halos
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const src = map.getSource("delambre-zones") as maplibregl.GeoJSONSource | undefined;
    if (src) {
      src.setData(buildZonesGeoJson(zones, weights, activeZone.id));
    }
  }, [zones, weights, activeZone.id, mapReady]);

  // Vol orchestré + bascule Globe <-> Mercator + suivi du trait de rappel
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const projectionType = activeScale === "E2" || activeScale === "E3" ? "mercator" : "globe";
    try {
      map.setProjection({ type: projectionType });
    } catch {
      // ignore
    }
    const targetZoom = SCALE_ZOOM[activeScale];
    setCardOpen(true);
    if (reducedMotion) {
      map.jumpTo({ center: activeZone.coordinates, zoom: targetZoom });
    } else {
      map.flyTo({
        center: activeZone.coordinates,
        zoom: targetZoom,
        duration: 750,
        essential: false,
      });
    }

    updateProjectionCoords();
    map.on("move", updateProjectionCoords);
    map.on("zoom", updateProjectionCoords);
    map.on("resize", updateProjectionCoords);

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

    return () => {
      observer?.disconnect();
      map.off("move", updateProjectionCoords);
      map.off("zoom", updateProjectionCoords);
      map.off("resize", updateProjectionCoords);
    };
  }, [activeZone.id, activeScale, reducedMotion, mapReady, updateProjectionCoords]);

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

  // Placement automatique anti-collision (côté gauche ou droit de la carte, évite contrôles top-left et bas)
  const cardWidth = 340;
  const cardHeight = 310;
  const isNarrow = stageSize.w < 640;
  const preferLeft = markerScreen ? markerScreen.x > stageSize.w * 0.52 : true;
  const cardLeft = preferLeft
    ? 16
    : Math.max(16, stageSize.w - cardWidth - 16);
  const cardTop = Math.max(
    56,
    Math.min(
      stageSize.h - cardHeight - 48,
      markerScreen ? markerScreen.y - cardHeight / 2 : 80
    )
  );
  const anchorX = preferLeft ? cardLeft + cardWidth : cardLeft;
  const anchorY = cardTop + 44;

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
          style={isNarrow ? undefined : { left: `${cardLeft}px`, top: `${cardTop}px`, width: `${cardWidth}px` }}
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
