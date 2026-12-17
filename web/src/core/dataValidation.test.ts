import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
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
} from "./schemas";

const DATA_DIR = resolve(__dirname, "../../public/data");

function readJson(rel: string): unknown {
  return JSON.parse(readFileSync(resolve(DATA_DIR, rel), "utf-8"));
}

describe("Zod validation of generated static JSON files", () => {
  it("parses all core root JSON files cleanly", () => {
    const manifest = ManifestSchema.parse(readJson("manifest.json"));
    const usages = UsagesFileSchema.parse(readJson("usages.json"));
    const models = ModelsFileSchema.parse(readJson("models.json"));
    const zones = ZonesFileSchema.parse(readJson("zones.json"));
    const grid = GridFileSchema.parse(readJson("grid.json"));
    const water = WaterFileSchema.parse(readJson("water.json"));
    const rules = EvidenceRulesSchema.parse(readJson("evidence_rules.json"));
    const equivalents = EquivalentsFileSchema.parse(readJson("equivalents.json"));
    const cn = ScenariosFileSchema.parse(readJson("scenarios/cn-scenarios.json"));

    expect(Object.keys(manifest.files).length).toBe(58);
    expect(usages.usages.length).toBe(5);
    expect(models.models.length).toBe(16);
    expect(zones.zones.length).toBe(10);
    expect(Object.keys(grid.grids).length).toBe(9);
    expect(Object.keys(water.zones).length).toBe(10);
    expect(rules.calibration_status).toBe("non_calibree");
    expect(equivalents.items.length).toBeGreaterThanOrEqual(10);
    expect(cn.entries.length).toBe(9);
  });

  it("parses all 10 zone contexts and all 40 E0-E3 document files", () => {
    const zones = ZonesFileSchema.parse(readJson("zones.json")).zones;
    for (const z of zones) {
      const ctx = ZoneContextSchema.parse(readJson(`context/${z.id}.json`));
      expect(ctx.zone_id).toBe(z.id);
      for (const scale of ["E0", "E1", "E2", "E3"] as const) {
        const docs = ScaleDocsFileSchema.parse(readJson(`docs/${z.id}/${scale}.json`));
        expect(docs.scale).toBe(scale);
      }
    }
  });
});
