import React, { Suspense, lazy, useEffect, useMemo, useState } from "react";
import {
  aggregateWeightedZones,
  calculateForZone,
  formatSigFr,
  scaleUnitInterval,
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
const CaseStudyPage = lazy(() =>
  import("./app/components/CaseStudyPage").then((m) => ({ default: m.CaseStudyPage }))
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
    caseStudyZoneId,
    mobileTab,
    reducedMotion,
    setDataset,
    setError,
    setActiveZoneId,
    setActiveScale,
    setViewMode,
    openCaseStudy,
    setMobileTab,
    toggleReducedMotion,
  } = useDelambreStore();

  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [scenariosMenuOpen, setScenariosMenuOpen] = useState(false);
  const [mobileKpiExpanded, setMobileKpiExpanded] = useState(false);

  useEffect(() => {
    loadCoreDataset()
      .then(setDataset)
      .catch((err) => setError(err instanceof Error ? err.message : String(err)));
  }, [setDataset, setError]);

  // Synchronisation URL hash (#/etudes-de-cas et #/etude-de-cas/{zoneId})
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash;
      if (hash === "#/etudes-de-cas" || hash === "#/etudes-de-cas/") {
        openCaseStudy(null, false);
        return;
      }
      const m = hash.match(/^#\/etude-de-cas\/([a-z0-9_]+)$/i);
      if (m) {
        openCaseStudy(m[1], false);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [openCaseStudy]);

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

  // Résumé compact 1 ligne pour la barre KPI mobile
  const eScaled = scaleUnitInterval(weighted.energyWh, "Wh");
  const cScaled = weighted.co2G ? scaleUnitInterval(weighted.co2G, "gCO₂eq") : null;
  const wScaled = scaleUnitInterval(weighted.waterTotalMl, "mL");

  return (
    <div className={reducedMotion ? "app-shell no-motion" : "app-shell"}>
      <a href="#main-content" className="skip-link">
        Aller au contenu principal
      </a>

      <header className="topbar">
        <div className="brand">
          <h1>Delambre</h1>
          <span className="tagline desktop-only">
            Inférence IA distante · fourchettes sourcées · géographie par échelles
          </span>
        </div>

        {/* Badge zone active compact sur mobile */}
        <span className="mobile-only mobile-zone-pill">
          {activeZone.name.split(" / ")[0].split(" (")[0]} · {activeScale}
        </span>

        {/* Navigation desktop */}
        <nav className="mode-nav desktop-only" aria-label="Vues principales">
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

          <button
            type="button"
            className={viewMode === "case_studies" ? "tab-btn active" : "tab-btn"}
            onClick={() => {
              openCaseStudy(null);
              setScenariosMenuOpen(false);
            }}
            aria-pressed={viewMode === "case_studies"}
          >
            Études de cas (10)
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

        <div className="topbar-actions desktop-only">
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

      {/* Bandeau KPI mobile ultra-compact sur 1 ligne (dépliable au toucher) */}
      {viewMode !== "case_studies" && (
        <button
          type="button"
          className="mobile-only mobile-kpi-strip"
          onClick={() => setMobileKpiExpanded((v) => !v)}
          aria-expanded={mobileKpiExpanded}
          aria-label="Afficher ou masquer le détail des fourchettes globales"
        >
          <span>
            ⚡ {formatSigFr(eScaled.min)}–{formatSigFr(eScaled.max)} {eScaled.unit}
          </span>
          <span>
            ☁ {cScaled ? `${formatSigFr(cScaled.min)}–${formatSigFr(cScaled.max)} ${cScaled.unit}` : "N/D"}
          </span>
          <span>
            💧 {formatSigFr(wScaled.min)}–{formatSigFr(wScaled.max)} {wScaled.unit}
          </span>
          <span aria-hidden="true" className="mobile-kpi-chevron">
            {mobileKpiExpanded ? "▴" : "▾"}
          </span>
        </button>
      )}

      {/* Barre de KPI complète (toujours visible sur desktop, dépliable sur mobile) */}
      {viewMode !== "case_studies" && (
        <section
          className={mobileKpiExpanded ? "summary-bar is-mobile-open" : "summary-bar"}
          aria-label="Fourchettes pondérées globales"
          aria-live="polite"
        >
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
      )}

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

      <div
        className={`workspace-grid mobile-tab-${mobileTab}${
          viewMode === "case_studies" ? " is-case-study-mode" : ""
        }`}
      >
        <div className="pane-wrap pane-left">
          <LeftPanel dataset={dataset} />
        </div>

        <main id="main-content" className="main-stage pane-wrap pane-main">
          {/* Barre de sous-vues dans l'onglet mobile « Plus » */}
          {mobileTab === "more" && (
            <div className="mobile-only mobile-more-bar">
              <div className="mobile-sub-tabs" role="tablist" aria-label="Autres vues">
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === "case_studies"}
                  className={viewMode === "case_studies" ? "tab-btn active" : "tab-btn"}
                  onClick={() => openCaseStudy(null)}
                >
                  Études de cas (10)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === "table"}
                  className={viewMode === "table" ? "tab-btn active" : "tab-btn"}
                  onClick={() => setViewMode("table")}
                >
                  Tableau
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === "scenarios"}
                  className={viewMode === "scenarios" ? "tab-btn active" : "tab-btn"}
                  onClick={() => setViewMode("scenarios")}
                >
                  Scénarios Chine
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === "benchmark"}
                  className={viewMode === "benchmark" ? "tab-btn active" : "tab-btn"}
                  onClick={() => setViewMode("benchmark")}
                >
                  Banc d'essai
                </button>
              </div>
              <div className="mobile-utility-row">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={toggleReducedMotion}
                  aria-pressed={reducedMotion}
                >
                  {reducedMotion ? "Animations réduites : ON" : "Réduire animations"}
                </button>
                <button type="button" className="btn-ghost" onClick={handleSaveSession}>
                  Exporter JSON
                </button>
              </div>
            </div>
          )}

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
                onSelectZone={(zid) => {
                  setActiveZoneId(zid);
                  setMobileTab("docs");
                }}
              />
            )}
            {viewMode === "scenarios" && (
              <ScenariosView
                scenarios={dataset.cnScenarios}
                onInspectZone={(zid) => {
                  setActiveZoneId(zid);
                  setViewMode("globe");
                  setMobileTab("map");
                }}
              />
            )}
            {viewMode === "benchmark" && <BenchmarkView />}
            {viewMode === "case_studies" && (
              <CaseStudyPage
                zoneId={caseStudyZoneId}
                onSelectCase={(zid) => openCaseStudy(zid)}
                onOpenOnGlobe={(zid) => {
                  setActiveZoneId(zid);
                  setViewMode("globe");
                  setMobileTab("map");
                }}
              />
            )}
          </Suspense>
        </main>

        <div className="pane-wrap pane-right">
          <RightPanel
            zones={dataset.zones}
            perZone={perZone}
            weighted={weighted}
            equivalents={dataset.equivalents}
            activeZone={activeZone}
            activeScale={activeScale}
            onSelectScale={setActiveScale}
            variance={perZone[activeZone.id]?.variance ?? weighted.variance}
          />
        </div>
      </div>

      {/* Barre de navigation inférieure fixe pour smartphones (<= 960px) */}
      <nav className="mobile-only mobile-bottom-nav" aria-label="Navigation mobile">
        <button
          type="button"
          className={mobileTab === "map" ? "bottom-nav-btn active" : "bottom-nav-btn"}
          aria-current={mobileTab === "map" ? "page" : undefined}
          onClick={() => {
            setViewMode("globe");
            setMobileTab("map");
          }}
        >
          <span aria-hidden="true" className="bottom-nav-icon">🌍</span>
          <span>Carte</span>
        </button>
        <button
          type="button"
          className={mobileTab === "params" ? "bottom-nav-btn active" : "bottom-nav-btn"}
          aria-current={mobileTab === "params" ? "page" : undefined}
          onClick={() => setMobileTab("params")}
        >
          <span aria-hidden="true" className="bottom-nav-icon">🎛</span>
          <span>Paramètres</span>
        </button>
        <button
          type="button"
          className={mobileTab === "docs" ? "bottom-nav-btn active" : "bottom-nav-btn"}
          aria-current={mobileTab === "docs" ? "page" : undefined}
          onClick={() => setMobileTab("docs")}
        >
          <span aria-hidden="true" className="bottom-nav-icon">📚</span>
          <span>Dossiers</span>
        </button>
        <button
          type="button"
          className={mobileTab === "more" ? "bottom-nav-btn active" : "bottom-nav-btn"}
          aria-current={mobileTab === "more" ? "page" : undefined}
          onClick={() => {
            if (viewMode === "globe") setViewMode("table");
            setMobileTab("more");
          }}
        >
          <span aria-hidden="true" className="bottom-nav-icon">📊</span>
          <span>Plus</span>
        </button>
      </nav>
    </div>
  );
};
