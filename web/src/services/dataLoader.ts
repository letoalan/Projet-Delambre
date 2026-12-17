import {
  EquivalentsFileSchema,
  EvidenceRulesSchema,
  GridFileSchema,
  ManifestSchema,
  ModelsFileSchema,
  ScaleDocsFileSchema,
  ScenariosFileSchema,
  UsagesFileSchema,
  WaterFileSchema,
  ZoneContextSchema,
  ZonesFileSchema,
  type EquivalentsFile,
  type EvidenceRules,
  type GridEntry,
  type Manifest,
  type ModelProfile,
  type ScaleDocsFile,
  type ScaleId,
  type ScenariosFile,
  type Usage,
  type WaterZone,
  type Zone,
  type ZoneContext,
} from "../core/schemas";

export interface DelambreDataset {
  manifest: Manifest;
  usages: Usage[];
  models: ModelProfile[];
  zones: Zone[];
  grids: Record<string, GridEntry>;
  water: Record<string, WaterZone>;
  evidenceRules: EvidenceRules;
  equivalents: EquivalentsFile;
  cnScenarios: ScenariosFile;
}

async function fetchJson<T>(url: string, parser: { parse: (v: unknown) => T }): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Impossible de charger ${url} (HTTP ${res.status})`);
  }
  const raw: unknown = await res.json();
  return parser.parse(raw);
}

const DATA_BASE = `${import.meta.env.BASE_URL}data`;

export async function loadCoreDataset(): Promise<DelambreDataset> {
  const [
    manifest,
    usagesFile,
    modelsFile,
    zonesFile,
    gridFile,
    waterFile,
    evidenceRules,
    equivalents,
    cnScenarios,
  ] = await Promise.all([
    fetchJson(`${DATA_BASE}/manifest.json`, ManifestSchema),
    fetchJson(`${DATA_BASE}/usages.json`, UsagesFileSchema),
    fetchJson(`${DATA_BASE}/models.json`, ModelsFileSchema),
    fetchJson(`${DATA_BASE}/zones.json`, ZonesFileSchema),
    fetchJson(`${DATA_BASE}/grid.json`, GridFileSchema),
    fetchJson(`${DATA_BASE}/water.json`, WaterFileSchema),
    fetchJson(`${DATA_BASE}/evidence_rules.json`, EvidenceRulesSchema),
    fetchJson(`${DATA_BASE}/equivalents.json`, EquivalentsFileSchema),
    fetchJson(`${DATA_BASE}/scenarios/cn-scenarios.json`, ScenariosFileSchema),
  ]);

  return {
    manifest,
    usages: usagesFile.usages,
    models: modelsFile.models,
    zones: zonesFile.zones,
    grids: gridFile.grids,
    water: waterFile.zones,
    evidenceRules,
    equivalents,
    cnScenarios,
  };
}

export async function loadZoneContext(zoneId: string): Promise<ZoneContext> {
  return fetchJson(`${DATA_BASE}/context/${zoneId}.json`, ZoneContextSchema);
}

export async function loadScaleDocs(zoneId: string, scale: ScaleId): Promise<ScaleDocsFile> {
  return fetchJson(`${DATA_BASE}/docs/${zoneId}/${scale}.json`, ScaleDocsFileSchema);
}
