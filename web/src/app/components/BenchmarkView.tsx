import React, { useEffect, useState } from "react";
import { formatRange } from "../../core/calc";
import {
  detectRuntimeCapabilities,
  FIXED_BENCHMARK_SCENARIOS,
  runLocalComputeBenchmark,
  type BenchmarkResult,
} from "../../services/benchmark";

export const BenchmarkView: React.FC = () => {
  const [caps, setCaps] = useState<{
    webgpu: boolean;
    crossOriginIsolated: boolean;
    hardwareConcurrency: number;
  } | null>(null);
  const [scenarioId, setScenarioId] = useState(FIXED_BENCHMARK_SCENARIOS[0].id);
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<BenchmarkResult[]>([]);

  useEffect(() => {
    detectRuntimeCapabilities().then(setCaps);
  }, []);

  const scenario =
    FIXED_BENCHMARK_SCENARIOS.find((s) => s.id === scenarioId) ?? FIXED_BENCHMARK_SCENARIOS[0];

  const handleRun = async (backend: "webgpu" | "wasm_cpu") => {
    setRunning(true);
    try {
      const res = await runLocalComputeBenchmark(scenario, backend);
      setResults((prev) => [res, ...prev.slice(0, 5)]);
    } finally {
      setRunning(false);
    }
  };

  return (
    <section className="benchmark-view" aria-label="Banc d'essai navigateur">
      <h2>Banc d'essai navigateur (local, sans installation)</h2>
      <p className="hint">
        Scénarios figés et reproductibles. L'énergie locale affichée est{" "}
        <strong>estimée par modèle de puissance</strong> (aucune mesure matérielle native en
        application web).
      </p>

      {caps && (
        <div className="caps-grid" role="status">
          <div className="cap-card">
            <span>WebGPU</span>
            <strong>{caps.webgpu ? "Disponible" : "Indisponible (repli CPU/WASM)"}</strong>
          </div>
          <div className="cap-card">
            <span>COOP / COEP (coi-serviceworker)</span>
            <strong>{caps.crossOriginIsolated ? "Actif (multi-thread WASM)" : "Inactif (repli mono-thread)"}</strong>
          </div>
          <div className="cap-card">
            <span>Cœurs logiques</span>
            <strong>{caps.hardwareConcurrency || "Inconnu"}</strong>
          </div>
        </div>
      )}

      <div className="callout callout-warn">
        <strong>Avertissement de taille :</strong> le téléchargement d'un petit modèle quantifié
        (WebLLM / Transformers.js) représente environ {scenario.weightDownloadMb} Mo en cache
        navigateur. Le banc ci-dessous exécute d'abord une charge matricielle locale sans
        téléchargement réseau, compatible avec les postes verrouillés.
      </div>

      <div className="bench-controls">
        <label htmlFor="bench-scenario">Scénario reproductible</label>
        <select
          id="bench-scenario"
          value={scenarioId}
          onChange={(e) => setScenarioId(e.target.value)}
        >
          {FIXED_BENCHMARK_SCENARIOS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        <p className="subtext">Prompt figé : « {scenario.prompt} »</p>

        <div className="btn-row">
          <button
            type="button"
            className="btn-primary"
            disabled={running}
            onClick={() => handleRun("wasm_cpu")}
          >
            {running ? "Exécution…" : "Lancer sur CPU / WASM"}
          </button>
          <button
            type="button"
            className="btn-secondary"
            disabled={running || !caps?.webgpu}
            onClick={() => handleRun("webgpu")}
          >
            Lancer sur WebGPU
          </button>
        </div>
      </div>

      {results.length > 0 && (
        <div className="table-scroll">
          <table className="data-table">
            <caption>Résultats du banc d'essai local (énergie locale estimée, preuve : modélisé)</caption>
            <thead>
              <tr>
                <th scope="col">Backend</th>
                <th scope="col">Durée</th>
                <th scope="col">Temps avant 1er token</th>
                <th scope="col">Débit</th>
                <th scope="col">Tokens traités</th>
                <th scope="col">Énergie locale estimée</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r, idx) => (
                <tr key={`${r.scenarioId}-${idx}`}>
                  <td>{r.backend === "webgpu" ? "WebGPU" : "CPU / WASM"}</td>
                  <td>{r.durationMs.toFixed(1)} ms</td>
                  <td>{r.ttftMs.toFixed(1)} ms</td>
                  <td>{r.tokensPerSec.toFixed(1)} tok/s</td>
                  <td>{r.tokensProcessed}</td>
                  <td>
                    {formatRange(r.estimatedLocalEnergyWh, "Wh", 2)}
                    <div className="subtext">{r.powerModelNote}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
