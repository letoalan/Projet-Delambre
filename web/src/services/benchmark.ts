import type { Interval } from "../core/calc";

export interface BenchmarkScenario {
  id: string;
  label: string;
  prompt: string;
  tokensIn: number;
  tokensOut: number;
  weightDownloadMb: number;
}

export interface BenchmarkResult {
  scenarioId: string;
  backend: "webgpu" | "wasm_cpu";
  durationMs: number;
  ttftMs: number;
  tokensProcessed: number;
  tokensPerSec: number;
  estimatedLocalEnergyWh: Interval;
  powerModelNote: string;
}

export const FIXED_BENCHMARK_SCENARIOS: BenchmarkScenario[] = [
  {
    id: "bench-short-qa",
    label: "Scénario figé 1 — Question courte (128 → 128 tokens)",
    prompt: "Explique en cinq lignes la différence entre énergie (Wh) et puissance (W).",
    tokensIn: 128,
    tokensOut: 128,
    weightDownloadMb: 420,
  },
  {
    id: "bench-summary",
    label: "Scénario figé 2 — Synthèse de paragraphe (512 → 192 tokens)",
    prompt: "Résume les contraintes d'approvisionnement électrique d'un centre de données.",
    tokensIn: 512,
    tokensOut: 192,
    weightDownloadMb: 420,
  },
];

export async function detectRuntimeCapabilities(): Promise<{
  webgpu: boolean;
  crossOriginIsolated: boolean;
  hardwareConcurrency: number;
}> {
  let webgpu = false;
  if (typeof navigator !== "undefined" && "gpu" in navigator) {
    try {
      const adapter = await (navigator as Navigator & { gpu: { requestAdapter: () => Promise<unknown> } }).gpu.requestAdapter();
      webgpu = Boolean(adapter);
    } catch {
      webgpu = false;
    }
  }
  return {
    webgpu,
    crossOriginIsolated: typeof self !== "undefined" ? Boolean(self.crossOriginIsolated) : false,
    hardwareConcurrency: typeof navigator !== "undefined" ? navigator.hardwareConcurrency ?? 0 : 0,
  };
}

/**
 * Exécute un banc de charge matricielle déterministe reproductible dans le navigateur
 * (sans téléchargement de poids tant que l'utilisateur n'active pas un modèle WebLLM/Transformers.js).
 * L'énergie locale retournée est explicitement une estimation basée sur un modèle de puissance [min, central, max].
 */
export async function runLocalComputeBenchmark(
  scenario: BenchmarkScenario,
  backend: "webgpu" | "wasm_cpu"
): Promise<BenchmarkResult> {
  const start = performance.now();
  const dim = backend === "webgpu" ? 96 : 128;
  const a = new Float32Array(dim * dim);
  const b = new Float32Array(dim * dim);
  for (let i = 0; i < a.length; i++) {
    a[i] = ((i % 17) - 8) * 0.05;
    b[i] = ((i % 13) - 6) * 0.05;
  }

  let acc = 0;
  let ttftMs = 0;
  const steps = Math.max(4, Math.round(scenario.tokensOut / 16));

  for (let s = 0; s < steps; s++) {
    for (let i = 0; i < dim; i++) {
      for (let j = 0; j < dim; j++) {
        acc += a[i * dim + j] * b[j * dim + i];
      }
    }
    if (s === 0) {
      ttftMs = performance.now() - start;
    }
    // Cède la boucle d'événements pour garder l'interface réactive
    await new Promise((r) => setTimeout(r, 0));
  }
  void acc;

  const durationMs = Math.max(1, performance.now() - start);
  const tokensProcessed = scenario.tokensIn + scenario.tokensOut;
  const tokensPerSec = scenario.tokensOut / (durationMs / 1000);
  const durationHours = durationMs / 3_600_000;

  // Modèle de puissance estimé (W) pour un poste fixe/portable d'établissement : [10 W, 22 W, 45 W]
  const powerMinW = backend === "webgpu" ? 15 : 10;
  const powerCentralW = backend === "webgpu" ? 28 : 20;
  const powerMaxW = backend === "webgpu" ? 55 : 40;

  return {
    scenarioId: scenario.id,
    backend,
    durationMs,
    ttftMs,
    tokensProcessed,
    tokensPerSec,
    estimatedLocalEnergyWh: {
      min: durationHours * powerMinW,
      central: durationHours * powerCentralW,
      max: durationHours * powerMaxW,
    },
    powerModelNote: `Modèle de puissance poste estimé [${powerMinW}–${powerMaxW} W] (non mesuré matériellement).`,
  };
}
