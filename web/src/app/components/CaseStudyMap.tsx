import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { BasemapId } from "../store";
import { BASEMAP_OPTIONS, buildBasemapStyle } from "../../services/basemaps";

export interface CaseStudyMapHandle {
  captureSnapshot: () => {
    dataUrl: string | null;
    zoom: number;
    center: [number, number];
    basemapLabel: string;
    attribution: string;
  };
}

interface Props {
  zoneName: string;
  coordinates: [number, number];
  defaultZoom: number;
  basemap: BasemapId;
  onChangeBasemap: (id: BasemapId) => void;
}

export const CaseStudyMap = React.forwardRef<CaseStudyMapHandle, Props>(
  ({ zoneName, coordinates, defaultZoom, basemap, onChangeBasemap }, ref) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<maplibregl.Map | null>(null);
    const [layersOpen, setLayersOpen] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [liveZoom, setLiveZoom] = useState(defaultZoom);
    const [viewState, setViewState] = useState<{ center: [number, number]; zoom: number }>({
      center: coordinates,
      zoom: defaultZoom,
    });

    // Réinitialiser le cadrage si on change d'étude de cas
    useEffect(() => {
      setViewState({ center: coordinates, zoom: defaultZoom });
      setLiveZoom(defaultZoom);
    }, [coordinates[0], coordinates[1], defaultZoom]);

    // Redimensionner la carte MapLibre et gérer la touche Échap en mode plein écran
    useEffect(() => {
      const raf = requestAnimationFrame(() => {
        mapRef.current?.resize();
      });
      const timer = window.setTimeout(() => {
        mapRef.current?.resize();
      }, 80);

      if (!isFullscreen) {
        return () => {
          cancelAnimationFrame(raf);
          window.clearTimeout(timer);
        };
      }

      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") setIsFullscreen(false);
      };
      window.addEventListener("keydown", onKey);
      return () => {
        cancelAnimationFrame(raf);
        window.clearTimeout(timer);
        document.body.style.overflow = prevOverflow;
        window.removeEventListener("keydown", onKey);
      };
    }, [isFullscreen]);

    useEffect(() => {
      if (!containerRef.current) return;
      const map = new maplibregl.Map({
        container: containerRef.current,
        style: buildBasemapStyle(basemap),
        center: viewState.center,
        zoom: viewState.zoom,
        attributionControl: false,
        canvasContextAttributes: { preserveDrawingBuffer: true },
      });

      map.addControl(new maplibregl.NavigationControl({ visualizePitch: false }), "top-left");
      map.addControl(new maplibregl.ScaleControl({ maxWidth: 120, unit: "metric" }), "bottom-left");

      const markerEl = document.createElement("div");
      markerEl.className = "cs-map-pin";
      markerEl.innerHTML = `<span class="cs-map-pin-dot"></span><span>${zoneName.split(" : ")[1] ?? zoneName}</span>`;
      new maplibregl.Marker({ element: markerEl, anchor: "left" }).setLngLat(coordinates).addTo(map);

      map.on("moveend", () => {
        const c = map.getCenter();
        const z = map.getZoom();
        setLiveZoom(z);
        setViewState({ center: [c.lng, c.lat], zoom: z });
      });

      mapRef.current = map;
      return () => {
        map.remove();
        mapRef.current = null;
      };
    }, [basemap, coordinates[0], coordinates[1], zoneName]);

    useImperativeHandle(
      ref,
      () => ({
        captureSnapshot: () => {
          const map = mapRef.current;
          const opt = BASEMAP_OPTIONS.find((b) => b.id === basemap) ?? BASEMAP_OPTIONS[0];
          if (!map) {
            return {
              dataUrl: null,
              zoom: liveZoom,
              center: viewState.center,
              basemapLabel: opt.label,
              attribution: opt.attribution,
            };
          }
          let dataUrl: string | null = null;
          try {
            dataUrl = map.getCanvas().toDataURL("image/png");
          } catch {
            dataUrl = null;
          }
          const c = map.getCenter();
          return {
            dataUrl,
            zoom: Number(map.getZoom().toFixed(1)),
            center: [Number(c.lng.toFixed(4)), Number(c.lat.toFixed(4))],
            basemapLabel: opt.label,
            attribution: opt.attribution,
          };
        },
      }),
      [basemap, liveZoom, viewState.center]
    );

    const activeOpt = BASEMAP_OPTIONS.find((b) => b.id === basemap) ?? BASEMAP_OPTIONS[0];

    return (
      <>
        {isFullscreen && (
          <div
            className="cs-map-backdrop"
            aria-hidden="true"
            onClick={() => setIsFullscreen(false)}
          />
        )}
        <div className={isFullscreen ? "cs-map-box is-fullscreen" : "cs-map-box"}>
          <div
            ref={containerRef}
            className="cs-map-canvas"
            role="region"
            aria-label={`Carte interactive : ${zoneName}`}
          />

          {/* Indicateur du Nord + plein écran + sélecteur de couches */}
          <div className="map-top-right-controls">
            <div className="map-north-badge" title="Nord">
              <span aria-hidden="true">▲</span> N
            </div>

            <button
              type="button"
              className={isFullscreen ? "layer-switcher-btn active" : "layer-switcher-btn"}
              onClick={() => setIsFullscreen((v) => !v)}
              aria-pressed={isFullscreen}
              aria-label={isFullscreen ? "Quitter le plein écran" : "Afficher la carte en plein écran"}
              title={isFullscreen ? "Quitter le plein écran (Échap)" : "Carte plein écran"}
            >
              {isFullscreen ? (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="4 14 10 14 10 20" />
                  <polyline points="20 10 14 10 14 4" />
                  <line x1="14" y1="10" x2="21" y2="3" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </svg>
              ) : (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="15 3 21 3 21 9" />
                  <polyline points="9 21 3 21 3 15" />
                  <line x1="21" y1="3" x2="14" y2="10" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </svg>
              )}
            </button>

            <div className="layer-switcher-wrap">
              <button
                type="button"
                className={layersOpen ? "layer-switcher-btn active" : "layer-switcher-btn"}
                onClick={() => setLayersOpen((v) => !v)}
                aria-expanded={layersOpen}
                aria-label="Choisir la tuile cartographique"
                title="Changer de tuile cartographique"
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

              {layersOpen && (
                <div
                  className="layer-switcher-menu"
                  role="radiogroup"
                  aria-label="Tuiles disponibles"
                  onWheel={(e) => e.stopPropagation()}
                >
                  <div className="layer-menu-title">Choix de tuile</div>
                  {BASEMAP_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={basemap === opt.id}
                      className={basemap === opt.id ? "layer-opt-btn active" : "layer-opt-btn"}
                      onClick={() => {
                        onChangeBasemap(opt.id);
                        setLayersOpen(false);
                      }}
                    >
                      <strong>{opt.label}</strong>
                      <span className="subtext">{opt.description}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {isFullscreen && (
            <button
              type="button"
              className="cs-map-exit-fs-btn"
              onClick={() => setIsFullscreen(false)}
            >
              ✕ Fermer plein écran
            </button>
          )}

          <div className="cs-map-footer">
            <span>
              {activeOpt.label} · zoom {liveZoom.toFixed(1)} · {activeOpt.attribution}
            </span>
          </div>
        </div>
      </>
    );
  }
);
