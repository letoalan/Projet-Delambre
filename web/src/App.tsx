import React, { Suspense, lazy, useEffect, useMemo, useState } from "react";
import {
  aggregateWeightedZones,
  calculateForZone,
  type ZoneCalculation,
} from "./core/calc";
import { loadCoreDataset } from "./services/dataLoader";
import { exportSessionJson, saveSessionLocal } from "./services/storage";
import { useDelambreStore } from "./app/store";
import { LeftPanel } from "./app/components/LeftPanel";
import { RightPanel } from "./app/components/RightPanel";
import { RangeBarChart } from "./app/components/Charts";

const GlobeView = lazy(() =>
  import("./app/components/GlobeView").then((m) => ({ default: m.GlobeView }))
);
const AccessibleTable = lazy(() =>
  import("./app/components/AccessibleTable").then((m) => ({ default: m.AccessibleTable }))
);
const ScenariosView = lazy(() =>
  import("./app/components/ScenariosView").then((m) => ({ default: m.ScenariosView }))
);
const BenchmarkView = lazy(() =>
  import("./app/components/BenchmarkView").then((m) => ({ default: m.BenchmarkView }))
);

export const App: React.FC = () => {
  const {
    dataset,
    loading,
    error,
    usageId,
    modelId,
    contextMultiplier,
    weightMode,
    zoneWeights,
    activeZoneId,
    activeScale,
    viewMode,
    reducedMotion,
    setDataset,
    setError,
    setActiveZoneId,
    setActiveScale,
    setViewMode,
    toggleReducedMotion,
  } = useDelambreStore();

  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [scenariosMenuOpen, setScenariosMenuOpen] = useState(false);

  useEffect(() => {
    loadCoreDataset()
      .then(setDataset)
      .catch((err) => setError(err instanceof Error ? err.message : String(err)));
  }, [setDataset, setError]);

  const currentUsage = useMemo(
    () => dataset?.usages.find((u) => u.id === usageId) ?? dataset?.usages[0],
    [dataset, usageId]
  );

  const currentModel = useMemo(
    () => dataset?.models.find((m) => m.id === modelId) ?? dataset?.models[0],
    [dataset, modelId]
  );

  const perZone = useMemo<Record<string, ZoneCalculation>>(() => {
    if (!dataset || !currentUsage || !currentModel) return {};
    const out: Record<string, ZoneCalculation> = {};
    for (const zone of dataset.zones) {
      const grid = dataset.grids[zone.grid_zone];
      const water = dataset.water[zone.id];
      if (grid && water) {
        out[zone.id] = calculateForZone(
          currentUsage,
          currentModel,
          zone,
          grid,
          water,
          contextMultiplier
        );
      }
    }
    return out;
  }, [dataset, currentUsage, currentModel, contextMultiplier]);

  const weighted = useMemo(
    () => aggregateWeightedZones(perZone, zoneWeights),
    [perZone, zoneWeights]
  );

  const activeZone = useMemo(
    () => dataset?.zones.find((z) => z.id === activeZoneId) ?? dataset?.zones[0],
    [dataset, activeZoneId]
  );

  const hasChinaEstimated =
    (zoneWeights["chine_nord"] ?? 0) > 0 || activeZoneId === "chine_nord";

  const handleSaveSession = async () => {
    const snap = {
      id: `${Date.now()}`,
      name: `${usageId}-${modelId}`,
      savedAt: new Date().toISOString(),
      usageId,
      modelId,
      contextMultiplier,
      weightMode,
      zoneWeights,
      activeZoneId,
      activeScale,
      estimatedZoneWarning: hasChinaEstimated ? "Zone estimée, fiabilité réduite (Chine)" : null,
    };
    try {
      await saveSessionLocal(snap);
      exportSessionJson(snap);
      setSaveNotice("Session enregistrée localement (IndexedDB) et exportée en JSON.");
    } catch {
      exportSessionJson(snap);
      setSaveNotice("Session exportée en JSON.");
    }
    setTimeout(() => setSaveNotice(null), 4000);
  };

  if (loading) {
    return (
      <main className="loading-screen" aria-busy="true">
        <h1>Delambre</h1>
        <p>En cours de calcul — chargement et validation Zod des données sourcées…</p>
      </main>
    );
  }

  if (error || !dataset || !activeZone) {
    return (
      <main className="loading-screen" role="alert">
        <h1>Delambre — Donnée absente</h1>
        <p>{error ?? "Données indisponibles."}</p>
      </main>
    );
  }

  return (
    <div className={reducedMotion ? "app-shell no-motion" : "app-shell"}>
      <a href="#main-content" className="skip-link">
        Aller au contenu principal
      </a>

      <header className="topbar">
        <div className="brand">
          <h1>Delambre</h1>
          <span className="tagline">
            Inférence IA distante · fourchettes sourcées · géographie par échelles
          </span>
        </div>

        {/* §3 P2 — Regroupement Scénarios Chine + Banc d'essai sous un menu « Scénarios » */}
        <nav className="mode-nav" aria-label="Vues principales">
          <button
            type="button"
            className={viewMode === "globe" ? "tab-btn active" : "tab-btn"}
            onClick={() => {
              setViewMode("globe");
              setScenariosMenuOpen(false);
            }}
            aria-pressed={viewMode === "globe"}
          >
            Globe 3D
          </button>
          <button
            type="button"
            className={viewMode === "table" ? "tab-btn active" : "tab-btn"}
            onClick={() => {
              setViewMode("table");
              setScenariosMenuOpen(false);
            }}
            aria-pressed={viewMode === "table"}
          >
            Tableau accessible
          </button>

          <div className="dropdown-wrap">
            <button
              type="button"
              className={
                viewMode === "scenarios" || viewMode === "benchmark"
                  ? "tab-btn active"
                  : "tab-btn"
              }
              onClick={() => setScenariosMenuOpen((v) => !v)}
              aria-expanded={scenariosMenuOpen}
              aria-haspopup="menu"
            >
              Scénarios ▾
            </button>
            {scenariosMenuOpen && (
              <div className="dropdown-menu" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className={viewMode === "scenarios" ? "dropdown-item active" : "dropdown-item"}
                  onClick={() => {
                    setViewMode("scenarios");
                    setScenariosMenuOpen(false);
                  }}
                >
                  Chantier modèles chinois (A/B/C)
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className={viewMode === "benchmark" ? "dropdown-item active" : "dropdown-item"}
                  onClick={() => {
                    setViewMode("benchmark");
                    setScenariosMenuOpen(false);
                  }}
                >
                  Banc d'essai navigateur
                </button>
              </div>
            )}
          </div>
        </nav>

        <div className="topbar-actions">
          <button
            type="button"
            className="btn-ghost"
            onClick={toggleReducedMotion}
            aria-pressed={reducedMotion}
          >
            {reducedMotion ? "Animations réduites : ON" : "Réduire les animations"}
          </button>
          <button type="button" className="btn-ghost" onClick={handleSaveSession}>
            Exporter session
          </button>
        </div>
      </header>

      {/* §2.1 & §3 — Barre de KPI avec 3 barres de fourchette alignées + Build & sources */}
      <section className="summary-bar" aria-label="Fourchettes pondérées globales" aria-live="polite">
        <RangeBarChart
          label="Énergie (inférence + PUE)"
          interval={weighted.energyWh}
          unit="Wh"
          proof="modelise"
        />
        <RangeBarChart
          label="CO₂ (location-based pondéré)"
          interval={weighted.co2G}
          unit="gCO₂eq"
          proof={weighted.co2G ? "modelise" : "non_determinable"}
          missingReason={
            weighted.co2MissingZones.length > 0
              ? `zones non déterminables : ${weighted.co2MissingZones.join(", ")}`
              : null
          }
        />
        <RangeBarChart
          label="Eau totale (site + réseau)"
          interval={weighted.waterTotalMl}
          unit="mL"
          proof="modelise"
        />
        <div className="summary-meta-card">
          <span className="summary-label">Build &amp; sources</span>
          <p className="summary-meta-text">
            v{dataset.manifest.version} · {dataset.manifest.sources.length} sources ·{" "}
            {dataset.manifest.non_determinable_fields.length} champs non déterminables
          </p>
          {hasChinaEstimated && (
            <span className="badge badge-warn">Zone estimée, fiabilité réduite (Chine)</span>
          )}
        </div>
      </section>

      {saveNotice && (
        <div className="toast" role="status">
          {saveNotice}
        </div>
      )}

      {dataset.manifest.stale_sources.length > 0 && (
        <div className="callout callout-warn" role="alert">
          Avertissement : {dataset.manifest.stale_sources.length} source(s) dépassent leur seuil de
          fraîcheur.
        </div>
      )}

      <div className="workspace-grid">
        <LeftPanel dataset={dataset} />

        <main id="main-content" className="main-stage">
          <Suspense
            fallback={
              <div className="loading-screen" aria-busy="true">
                <p>Chargement de la vue…</p>
              </div>
            }
          >
            {viewMode === "globe" && (
              <GlobeView
                zones={dataset.zones}
                perZone={perZone}
                weights={zoneWeights}
                activeZone={activeZone}
                activeScale={activeScale}
                onSelectZone={setActiveZoneId}
              />
            )}
            {viewMode === "table" && (
              <AccessibleTable
                zones={dataset.zones}
                perZone={perZone}
                weights={zoneWeights}
                activeZoneId={activeZone.id}
                onSelectZone={setActiveZoneId}
              />
            )}
            {viewMode === "scenarios" && (
              <ScenariosView
                scenarios={dataset.cnScenarios}
                onInspectZone={(zid) => {
                  setActiveZoneId(zid);
                  setViewMode("globe");
                }}
              />
            )}
            {viewMode === "benchmark" && <BenchmarkView />}
          </Suspense>
        </main>

        <RightPanel
          zones={dataset.zones}
          perZone={perZone}
          activeZone={activeZone}
          activeScale={activeScale}
          onSelectScale={setActiveScale}
          variance={perZone[activeZone.id]?.variance ?? weighted.variance}
        />
      </div>
    </div>
  );
};
