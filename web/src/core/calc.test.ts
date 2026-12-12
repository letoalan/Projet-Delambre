import { describe, expect, it } from "vitest";
import {
  aggregateWeightedZones,
  computeCo2G,
  computeEnergyWh,
  computeVarianceShares,
  computeWaterMl,
  formatRange,
  formatSigFr,
  normalizeWeightsWithEdit,
  scaleUnitInterval,
} from "./calc";

describe("Delambre interval calculations", () => {
  it("preserves min <= central <= max and monotonicity with context multiplier", () => {
    const tIn = { min: 100, central: 200, max: 500 };
    const tOut = { min: 150, central: 400, max: 800 };
    const eIn = { min: 0.0001, central: 0.0002, max: 0.0005 };
    const eOut = { min: 0.001, central: 0.002, max: 0.005 };
    const mod = { min: 0, central: 0, max: 0 };
    const pue = { min: 1.1, central: 1.2, max: 1.35 };

    const e1 = computeEnergyWh(tIn, tOut, eIn, eOut, mod, pue, 1);
    const e3 = computeEnergyWh(tIn, tOut, eIn, eOut, mod, pue, 3);

    expect(e1.min).toBeLessThan(e1.central);
    expect(e1.central).toBeLessThan(e1.max);
    expect(e3.central).toBeGreaterThan(e1.central);
  });

  it("returns null for CO2 when grid intensity is non_determinable (no silent fallback)", () => {
    const e = { min: 0.5, central: 1.0, max: 2.0 };
    expect(computeCo2G(e, null)).toBeNull();
    expect(formatRange(null, "gCO2eq")).toBe("Non déterminable");
  });

  it("keeps water total equal to site + grid while preserving bounds", () => {
    const e = { min: 1, central: 2, max: 4 };
    const pue = { min: 1.1, central: 1.2, max: 1.4 };
    const wue = { min: 0.2, central: 0.5, max: 1.0 };
    const gw = { min: 1.0, central: 2.0, max: 3.0 };

    const res = computeWaterMl(e, pue, wue, gw);
    expect(res.total.min).toBeCloseTo(res.site.min + res.grid.min);
    expect(res.total.central).toBeCloseTo(res.site.central + res.grid.central);
    expect(res.total.max).toBeCloseTo(res.site.max + res.grid.max);
  });

  it("normalizes variance shares to 1", () => {
    const shares = computeVarianceShares(
      { min: 100, central: 200, max: 500 },
      { min: 150, central: 400, max: 800 },
      { min: 0.0001, central: 0.0002, max: 0.0005 },
      { min: 0.001, central: 0.002, max: 0.005 },
      { min: 0, central: 0, max: 0 },
      { min: 1.1, central: 1.2, max: 1.35 },
      { min: 250, central: 350, max: 450 }
    );
    const sum = shares.model + shares.usage + shares.pue + shares.grid;
    expect(sum).toBeCloseTo(1, 5);
  });

  it("flags missing CO2 zones during weighted aggregation", () => {
    const agg = aggregateWeightedZones(
      {
        ashburn: {
          zoneId: "ashburn",
          energyWh: { min: 1, central: 2, max: 3 },
          co2G: { min: 0.3, central: 0.7, max: 1.2 },
          co2NonDeterminableReason: null,
          waterTotalMl: { min: 2, central: 5, max: 10 },
          waterSiteMl: { min: 0.5, central: 1, max: 2 },
          waterGridMl: { min: 1.5, central: 4, max: 8 },
          waterBasis: "consommation",
          proof: "modelise",
          variance: { model: 0.4, usage: 0.3, pue: 0.1, grid: 0.2 },
        },
        chine_nord: {
          zoneId: "chine_nord",
          energyWh: { min: 1, central: 2, max: 3 },
          co2G: null,
          co2NonDeterminableReason: "Source en attente",
          waterTotalMl: { min: 2, central: 5, max: 10 },
          waterSiteMl: { min: 0.5, central: 1, max: 2 },
          waterGridMl: { min: 1.5, central: 4, max: 8 },
          waterBasis: "consommation",
          proof: "non_determinable",
          variance: { model: 0.5, usage: 0.4, pue: 0.1, grid: 0 },
        },
      },
      { ashburn: 0.5, chine_nord: 0.5 }
    );
    expect(agg.co2G).toBeNull();
    expect(agg.co2MissingZones).toEqual(["chine_nord"]);
  });

  it("formats ranges in French notation with <= 3 significant digits and automatic unit conversion", () => {
    expect(formatSigFr(976.27, 2)).toBe("980");
    expect(formatSigFr(0.314, 2)).toBe("0,31");
    expect(formatSigFr(172.78, 2)).toBe("170");

    const waterScaled = scaleUnitInterval({ min: 800, central: 1700, max: 4420.96 }, "mL");
    expect(waterScaled.unit).toBe("L");
    expect(waterScaled.max).toBeCloseTo(4.42096, 4);

    const formatted = formatRange({ min: 23.8, central: 172.78, max: 976.27 }, "Wh");
    expect(formatted).toContain("24 – 980 Wh");
    expect(formatted).toContain("central 170 Wh");
    expect(formatted).not.toContain(".");
  });

  it("auto-normalizes zone weights to 100% when editing a slider", () => {
    const next = normalizeWeightsWithEdit(
      { ashburn: 0.5, dallas: 0.25, dublin: 0.25 },
      "ashburn",
      0.8,
      ["ashburn", "dallas", "dublin"]
    );
    expect(next.ashburn).toBeCloseTo(0.8);
    expect(next.dallas).toBeCloseTo(0.1);
    expect(next.dublin).toBeCloseTo(0.1);
    expect(next.ashburn + next.dallas + next.dublin).toBeCloseTo(1);
  });
});
