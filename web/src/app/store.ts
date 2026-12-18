import { create } from "zustand";
import { normalizeWeightsWithEdit, type VarianceShares } from "../core/calc";
import type { ScaleId } from "../core/schemas";
import type { DelambreDataset } from "../services/dataLoader";

export type MainViewMode =
  | "landing"
  | "globe"
  | "table"
  | "scenarios"
  | "benchmark"
  | "case_studies"
  | "methodology";
export type WeightMode = "sourced" | "manual";
export type MobileTab = "map" | "params" | "docs" | "more";
export type BasemapId = "sentinel2" | "esri_hybrid" | "esri_street" | "osm";
export type DensityId = "compact" | "standard" | "comfort" | "projection";

/** Préférences d'affichage mémorisées localement (aucune donnée personnelle). */
interface DisplayPrefs {
  density: DensityId;
  leftCollapsed: boolean | null; // null = automatique selon la largeur
  rightCollapsed: boolean | null;
}

const DISPLAY_KEY = "delambre.display.v1";

function loadDisplayPrefs(): DisplayPrefs {
  const fallback: DisplayPrefs = { density: "standard", leftCollapsed: null, rightCollapsed: null };
  if (typeof window === "undefined" || !window.localStorage) return fallback;
  try {
    const raw = window.localStorage.getItem(DISPLAY_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<DisplayPrefs>;
    const density: DensityId = ["compact", "standard", "comfort", "projection"].includes(
      parsed.density as string
    )
      ? (parsed.density as DensityId)
      : "standard";
    return {
      density,
      leftCollapsed: typeof parsed.leftCollapsed === "boolean" ? parsed.leftCollapsed : null,
      rightCollapsed: typeof parsed.rightCollapsed === "boolean" ? parsed.rightCollapsed : null,
    };
  } catch {
    return fallback;
  }
}

function saveDisplayPrefs(prefs: DisplayPrefs): void {
  try {
    window.localStorage?.setItem(DISPLAY_KEY, JSON.stringify(prefs));
  } catch {
    // stockage indisponible (navigation privée) : préférence non mémorisée
  }
}

const initialDisplay = loadDisplayPrefs();

export interface DelambreState {
  dataset: DelambreDataset | null;
  loading: boolean;
  error: string | null;

  usageId: string;
  modelId: string;
  contextMultiplier: number;
  weightMode: WeightMode;
  zoneWeights: Record<string, number>;

  activeZoneId: string;
  pinnedZoneId: string | null;
  activeScale: ScaleId;
  viewMode: MainViewMode;
  caseStudyZoneId: string | null;
  mobileTab: MobileTab;
  basemap: BasemapId;
  reducedMotion: boolean;
  externalImageryUrl: string;
  activeFactorFilter: keyof VarianceShares | null;
  compareZoneIds: string[];
  density: DensityId;
  leftCollapsed: boolean | null;
  rightCollapsed: boolean | null;
  setDataset: (dataset: DelambreDataset) => void;
  setError: (error: string) => void;
  setUsageId: (id: string) => void;
  setModelId: (id: string) => void;
  setContextMultiplier: (mult: number) => void;
  setWeightMode: (mode: WeightMode) => void;
  setZoneWeight: (zoneId: string, weight: number) => void;
  setActiveZoneId: (zoneId: string) => void;
  togglePinZone: (zoneId: string) => void;
  setActiveScale: (scale: ScaleId) => void;
  setViewMode: (mode: MainViewMode) => void;
  openCaseStudy: (zoneId: string | null, syncHash?: boolean) => void;
  setMobileTab: (tab: MobileTab) => void;
  setBasemap: (basemap: BasemapId) => void;
  toggleReducedMotion: () => void;
  setExternalImageryUrl: (url: string) => void;
  setActiveFactorFilter: (factor: keyof VarianceShares | null) => void;
  setCompareZoneIds: (ids: string[]) => void;
  setDensity: (density: DensityId) => void;
  setPaneCollapsed: (pane: "left" | "right", collapsed: boolean | null) => void;
}

const prefersReducedMotion =
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const useDelambreStore = create<DelambreState>((set) => ({
  dataset: null,
  loading: true,
  error: null,

  usageId: "requete_type",
  modelId: "openai_terra_gpt5",
  contextMultiplier: 1,
  weightMode: "sourced",
  zoneWeights: { ashburn: 0.5, dallas: 0.3, dublin: 0.2 },

  activeZoneId: "ashburn",
  pinnedZoneId: null,
  activeScale: "E0",
  viewMode: "landing",
  caseStudyZoneId: null,
  mobileTab: "map",
  basemap: "sentinel2",
  reducedMotion: prefersReducedMotion,
  externalImageryUrl: "",
  activeFactorFilter: null,
  compareZoneIds: ["ashburn", "marseille", "chine_nord"],
  density: initialDisplay.density,
  leftCollapsed: initialDisplay.leftCollapsed,
  rightCollapsed: initialDisplay.rightCollapsed,
  setDataset: (dataset) => {
    const firstModel = dataset.models.find((m) => m.id === "openai_terra_gpt5") ?? dataset.models[0];
    const firstZone = Object.keys(firstModel.default_zone_weights)[0] ?? dataset.zones[0].id;
    set({
      dataset,
      loading: false,
      error: null,
      usageId: dataset.usages[0].id,
      modelId: firstModel.id,
      weightMode: "sourced",
      zoneWeights: { ...firstModel.default_zone_weights },
      activeZoneId: firstZone,
    });
  },
  setError: (error) => set({ error, loading: false }),
  setUsageId: (usageId) => set({ usageId }),
  setModelId: (modelId) =>
    set((state) => {
      const model = state.dataset?.models.find((m) => m.id === modelId);
      const nextWeights = model ? { ...model.default_zone_weights } : state.zoneWeights;
      const topZone =
        Object.entries(nextWeights).sort((a, b) => b[1] - a[1])[0]?.[0] ?? state.activeZoneId;
      const zoneObj = state.dataset?.zones.find((z) => z.id === topZone);
      const nextScale =
        state.activeScale === "E3" && zoneObj && !zoneObj.e3_available ? "E2" : state.activeScale;
      return {
        modelId,
        weightMode: "sourced",
        zoneWeights: nextWeights,
        activeZoneId: topZone,
        activeScale: nextScale,
      };
    }),
  setContextMultiplier: (contextMultiplier) => set({ contextMultiplier }),
  setWeightMode: (weightMode) =>
    set((state) => {
      if (weightMode === "sourced" && state.dataset) {
        const model = state.dataset.models.find((m) => m.id === state.modelId);
        if (model) {
          return { weightMode, zoneWeights: { ...model.default_zone_weights } };
        }
      }
      return { weightMode };
    }),
  setZoneWeight: (zoneId, weight) =>
    set((state) => {
      const allIds = state.dataset?.zones.map((z) => z.id) ?? Object.keys(state.zoneWeights);
      return {
        weightMode: "manual",
        zoneWeights: normalizeWeightsWithEdit(state.zoneWeights, zoneId, weight, allIds),
      };
    }),
  setActiveZoneId: (activeZoneId) =>
    set((state) => {
      const zoneObj = state.dataset?.zones.find((z) => z.id === activeZoneId);
      // §1.2 : ne jamais laisser E3 actif sur une zone où E3 n'est pas disponible
      const nextScale =
        state.activeScale === "E3" && zoneObj && !zoneObj.e3_available ? "E2" : state.activeScale;
      return { activeZoneId, activeScale: nextScale };
    }),
  togglePinZone: (zoneId) =>
    set((state) => ({
      pinnedZoneId: state.pinnedZoneId === zoneId ? null : zoneId,
    })),
  setActiveScale: (activeScale) =>
    set((state) => {
      if (activeScale === "E3") {
        const zoneObj = state.dataset?.zones.find((z) => z.id === state.activeZoneId);
        if (zoneObj && !zoneObj.e3_available) {
          return { activeScale: "E2" };
        }
      }
      return { activeScale };
    }),
  setViewMode: (viewMode) => {
    if (
      viewMode !== "case_studies" &&
      typeof window !== "undefined" &&
      window.location.hash.startsWith("#/etude")
    ) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    set({ viewMode });
  },
  openCaseStudy: (zoneId, syncHash = true) => {
    if (syncHash && typeof window !== "undefined") {
      const targetHash = zoneId ? `#/etude-de-cas/${zoneId}` : "#/etudes-de-cas";
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
    }
    set((state) => {
      if (!zoneId) {
        return { viewMode: "case_studies", caseStudyZoneId: null, mobileTab: "more" };
      }
      const zoneObj = state.dataset?.zones.find((z) => z.id === zoneId);
      const nextScale =
        state.activeScale === "E3" && zoneObj && !zoneObj.e3_available ? "E2" : state.activeScale;
      return {
        viewMode: "case_studies",
        caseStudyZoneId: zoneId,
        activeZoneId: zoneId,
        activeScale: nextScale,
        mobileTab: "more",
      };
    });
  },
  setMobileTab: (mobileTab) => set({ mobileTab }),
  setBasemap: (basemap) => set({ basemap }),
  toggleReducedMotion: () => set((state) => ({ reducedMotion: !state.reducedMotion })),
  setExternalImageryUrl: (externalImageryUrl) => set({ externalImageryUrl }),
  setActiveFactorFilter: (activeFactorFilter) =>
    set((state) => ({
      activeFactorFilter:
        state.activeFactorFilter === activeFactorFilter ? null : activeFactorFilter,
    })),
  setCompareZoneIds: (compareZoneIds) => set({ compareZoneIds: compareZoneIds.slice(0, 3) }),
  setDensity: (density) =>
    set((state) => {
      saveDisplayPrefs({
        density,
        leftCollapsed: state.leftCollapsed,
        rightCollapsed: state.rightCollapsed,
      });
      return { density };
    }),
  setPaneCollapsed: (pane, collapsed) =>
    set((state) => {
      const next = {
        density: state.density,
        leftCollapsed: pane === "left" ? collapsed : state.leftCollapsed,
        rightCollapsed: pane === "right" ? collapsed : state.rightCollapsed,
      };
      saveDisplayPrefs(next);
      return { leftCollapsed: next.leftCollapsed, rightCollapsed: next.rightCollapsed };
    }),
}));
