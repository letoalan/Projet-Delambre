import React from "react";
import type { DelambreDataset } from "../../services/dataLoader";
import { useDelambreStore } from "../store";
import { ZoneWeightsBar } from "./Charts";

interface Props {
  dataset: DelambreDataset;
}

export const LeftPanel: React.FC<Props> = ({ dataset }) => {
  const {
    usageId,
    modelId,
    contextMultiplier,
    weightMode,
    zoneWeights,
    activeZoneId,
    setUsageId,
    setModelId,
    setContextMultiplier,
    setWeightMode,
    setZoneWeight,
    setActiveZoneId,
  } = useDelambreStore();

  const currentUsage = dataset.usages.find((u) => u.id === usageId) ?? dataset.usages[0];
  const currentModel = dataset.models.find((m) => m.id === modelId) ?? dataset.models[0];

  return (
    <aside className="panel panel-left" aria-label="Paramètres d'estimation">
      <h2 className="panel-title">Paramètres</h2>

      <details className="accordion" open>
        <summary>1. Usage</summary>
        <div className="accordion-body">
          <label htmlFor="usage-select" className="sr-only">
            Usage
          </label>
          <select
            id="usage-select"
            value={usageId}
            onChange={(e) => setUsageId(e.target.value)}
          >
            {dataset.usages.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
          <p className="hint">{currentUsage.description}</p>
          {currentUsage.precomputed_only && (
            <p className="badge badge-info">Précalculé uniquement en v1</p>
          )}
        </div>
      </details>

      <details className="accordion" open>
        <summary>2. Longueur de contexte (×{contextMultiplier.toLocaleString("fr-FR")})</summary>
        <div className="accordion-body">
          <label htmlFor="context-mult" className="sr-only">
            Multiplicateur de contexte
          </label>
          <input
            id="context-mult"
            type="range"
            min={1}
            max={4}
            step={0.5}
            value={contextMultiplier}
            onChange={(e) => setContextMultiplier(Number(e.target.value))}
          />
          <p className="hint">
            Majore les tokens d'entrée (pièces jointes ou historique long).
          </p>
        </div>
      </details>

      <details className="accordion" open>
        <summary>3. Famille de modèle</summary>
        <div className="accordion-body">
          <label htmlFor="model-select" className="sr-only">
            Famille de modèle
          </label>
          <select
            id="model-select"
            value={modelId}
            title={currentModel.label}
            onChange={(e) => setModelId(e.target.value)}
          >
            {dataset.models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
          <p className="model-full-name" title={currentModel.label}>
            <strong>{currentModel.label}</strong>
          </p>
          <p className="hint">
            {currentModel.family} · taille : {currentModel.size_class}
          </p>
          {!currentModel.size_disclosed && (
            <p className="badge badge-warn">Taille non divulguée → fourchette élargie</p>
          )}
        </div>
      </details>

      <details className="accordion" open>
        <summary>
          4. Zones plausibles{" "}
          <span className="badge badge-neutral" title="Hypothèses de travail avant calibrage">
            non calibrées
          </span>
        </summary>
        <div className="accordion-body">
          {/* §2.3 — Distinction Pondération sourcée vs Scénario manuel */}
          <div className="segmented-control" role="group" aria-label="Mode de pondération des zones">
            <button
              type="button"
              className={weightMode === "sourced" ? "seg-btn active" : "seg-btn"}
              onClick={() => setWeightMode("sourced")}
              aria-pressed={weightMode === "sourced"}
            >
              Pondération sourcée
            </button>
            <button
              type="button"
              className={weightMode === "manual" ? "seg-btn active" : "seg-btn"}
              onClick={() => setWeightMode("manual")}
              aria-pressed={weightMode === "manual"}
            >
              Scénario manuel
            </button>
          </div>

          {weightMode === "manual" ? (
            <p className="badge badge-warn">Hypothèse manuelle — normalisation auto à 100 %</p>
          ) : (
            <p className="hint">Valeurs issues des indices déclarés (lecture seule).</p>
          )}

          <ZoneWeightsBar zones={dataset.zones} weights={zoneWeights} />

          <ul className="zone-weight-list scrollable-list" aria-label="Liste des 10 zones">
            {dataset.zones.map((z) => {
              const w = zoneWeights[z.id] ?? 0;
              const isSelected = z.id === activeZoneId;
              return (
                <li key={z.id} className={isSelected ? "zone-row active" : "zone-row"}>
                  <div className="zone-row-head">
                    <button
                      type="button"
                      className="zone-select-btn"
                      onClick={() => setActiveZoneId(z.id)}
                      aria-pressed={isSelected}
                    >
                      {z.name}
                    </button>
                    <span className="zone-weight-val">{Math.round(w * 100)} %</span>
                  </div>
                  <input
                    type="range"
                    aria-label={`Pondération pour ${z.name}`}
                    min={0}
                    max={1}
                    step={0.05}
                    value={w}
                    disabled={weightMode === "sourced"}
                    onChange={(e) => setZoneWeight(z.id, Number(e.target.value))}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      </details>

      <details className="accordion">
        <summary>Hors périmètre affiché</summary>
        <div className="accordion-body">
          <ul className="scope-list">
            {dataset.evidenceRules.excluded_scope.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </details>
    </aside>
  );
};
