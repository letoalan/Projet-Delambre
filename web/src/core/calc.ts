import type {
  GridEntry,
  Measure,
  ModelProfile,
  ProofLevel,
  Usage,
  WaterZone,
  Zone,
} from "./schemas";

export interface Interval {
  min: number;
  central: number;
  max: number;
}

export interface VarianceShares {
  model: number;
  usage: number;
  pue: number;
  grid: number;
}

export interface ZoneCalculation {
  zoneId: string;
  energyWh: Interval;
  co2G: Interval | null;
  co2NonDeterminableReason: string | null;
  waterTotalMl: Interval;
  waterSiteMl: Interval;
  waterGridMl: Interval;
  waterBasis: WaterZone["accounting_basis"];
  proof: ProofLevel;
  variance: VarianceShares;
}

export interface WeightedCalculation {
  energyWh: Interval;
  co2G: Interval | null;
  co2PartialWeight: number;
  co2MissingZones: string[];
  waterTotalMl: Interval;
  variance: VarianceShares;
}

export function intervalFromMeasure(m: Measure): Interval | null {
  if (m.proof === "non_determinable" || m.min === null || m.central === null || m.max === null) {
    return null;
  }
  return { min: m.min, central: m.central, max: m.max };
}

export function computeEnergyWh(
  tokensIn: Interval,
  tokensOut: Interval,
  eIn: Interval,
  eOut: Interval,
  modalityWh: Interval,
  pue: Interval,
  contextMultiplier = 1
): Interval {
  const mult = Math.max(1, contextMultiplier);
  return {
    min: (tokensIn.min * mult * eIn.min + tokensOut.min * eOut.min + modalityWh.min) * pue.min,
    central:
      (tokensIn.central * mult * eIn.central + tokensOut.central * eOut.central + modalityWh.central) *
      pue.central,
    max: (tokensIn.max * mult * eIn.max + tokensOut.max * eOut.max + modalityWh.max) * pue.max,
  };
}

export function computeCo2G(energyWh: Interval, gridIntensity: Interval | null): Interval | null {
  if (!gridIntensity) return null;
  return {
    min: (energyWh.min / 1000) * gridIntensity.min,
    central: (energyWh.central / 1000) * gridIntensity.central,
    max: (energyWh.max / 1000) * gridIntensity.max,
  };
}

export function computeWaterMl(
  energyWh: Interval,
  pue: Interval,
  wueSite: Interval,
  gridWater: Interval
): { total: Interval; site: Interval; grid: Interval } {
  const eItMin = energyWh.min / pue.max;
  const eItCen = energyWh.central / pue.central;
  const eItMax = energyWh.max / pue.min;

  const site: Interval = {
    min: eItMin * wueSite.min,
    central: eItCen * wueSite.central,
    max: eItMax * wueSite.max,
  };
  const grid: Interval = {
    min: energyWh.min * gridWater.min,
    central: energyWh.central * gridWater.central,
    max: energyWh.max * gridWater.max,
  };
  const total: Interval = {
    min: site.min + grid.min,
    central: site.central + grid.central,
    max: site.max + grid.max,
  };
  return { total, site, grid };
}

export function computeVarianceShares(
  tokensIn: Interval,
  tokensOut: Interval,
  eIn: Interval,
  eOut: Interval,
  modalityWh: Interval,
  pue: Interval,
  gridIntensity: Interval | null,
  contextMultiplier = 1
): VarianceShares {
  const mult = Math.max(1, contextMultiplier);
  const evalMetric = (
    ti: number,
    to: number,
    ei: number,
    eo: number,
    mod: number,
    p: number,
    g: number
  ) => ((ti * mult * ei + to * eo + mod) * p * g) / 1000;

  const gMin = gridIntensity ? gridIntensity.min : 1;
  const gCen = gridIntensity ? gridIntensity.central : 1;
  const gMax = gridIntensity ? gridIntensity.max : 1;

  const spanModel = Math.abs(
    evalMetric(tokensIn.central, tokensOut.central, eIn.max, eOut.max, modalityWh.central, pue.central, gCen) -
      evalMetric(tokensIn.central, tokensOut.central, eIn.min, eOut.min, modalityWh.central, pue.central, gCen)
  );
  const spanUsage = Math.abs(
    evalMetric(tokensIn.max, tokensOut.max, eIn.central, eOut.central, modalityWh.max, pue.central, gCen) -
      evalMetric(tokensIn.min, tokensOut.min, eIn.central, eOut.central, modalityWh.min, pue.central, gCen)
  );
  const spanPue = Math.abs(
    evalMetric(tokensIn.central, tokensOut.central, eIn.central, eOut.central, modalityWh.central, pue.max, gCen) -
      evalMetric(tokensIn.central, tokensOut.central, eIn.central, eOut.central, modalityWh.central, pue.min, gCen)
  );
  const spanGrid = gridIntensity
    ? Math.abs(
        evalMetric(tokensIn.central, tokensOut.central, eIn.central, eOut.central, modalityWh.central, pue.central, gMax) -
          evalMetric(tokensIn.central, tokensOut.central, eIn.central, eOut.central, modalityWh.central, pue.central, gMin)
      )
    : 0;

  const total = spanModel + spanUsage + spanPue + spanGrid;
  if (total <= 0) {
    return { model: 0.25, usage: 0.25, pue: 0.25, grid: 0.25 };
  }
  return {
    model: spanModel / total,
    usage: spanUsage / total,
    pue: spanPue / total,
    grid: spanGrid / total,
  };
}

export function calculateForZone(
  usage: Usage,
  model: ModelProfile,
  zone: Zone,
  grid: GridEntry,
  water: WaterZone,
  contextMultiplier = 1
): ZoneCalculation {
  const tIn = intervalFromMeasure(usage.tokens_in)!;
  const tOut = intervalFromMeasure(usage.tokens_out)!;
  const modWh = intervalFromMeasure(usage.modality_energy_wh)!;
  const eIn = intervalFromMeasure(model.energy_per_input_token_wh)!;
  const eOut = intervalFromMeasure(model.energy_per_output_token_wh)!;
  const pue = intervalFromMeasure(zone.pue)!;
  const gridI = intervalFromMeasure(grid.carbon_intensity_g_per_kwh);
  const wueSite = intervalFromMeasure(water.wue_site_l_per_kwh)!;
  const gridWater = intervalFromMeasure(water.grid_water_l_per_kwh)!;

  const energyWh = computeEnergyWh(tIn, tOut, eIn, eOut, modWh, pue, contextMultiplier);
  const co2G = computeCo2G(energyWh, gridI);
  const { total, site, grid: waterGrid } = computeWaterMl(energyWh, pue, wueSite, gridWater);
  const variance = computeVarianceShares(
    tIn,
    tOut,
    eIn,
    eOut,
    modWh,
    pue,
    gridI,
    contextMultiplier
  );

  return {
    zoneId: zone.id,
    energyWh,
    co2G,
    co2NonDeterminableReason:
      co2G === null
        ? grid.carbon_intensity_g_per_kwh.reason ?? "Intensité carbone non déterminable"
        : null,
    waterTotalMl: total,
    waterSiteMl: site,
    waterGridMl: waterGrid,
    waterBasis: water.accounting_basis,
    proof: co2G === null ? "non_determinable" : "modelise",
    variance,
  };
}

export function aggregateWeightedZones(
  perZone: Record<string, ZoneCalculation>,
  weights: Record<string, number>
): WeightedCalculation {
  const entries = Object.entries(weights).filter(([, w]) => w > 0);
  const sumW = entries.reduce((acc, [, w]) => acc + w, 0);
  const norm = sumW > 0 ? entries.map(([id, w]) => [id, w / sumW] as const) : [];

  const energyWh: Interval = { min: 0, central: 0, max: 0 };
  const waterTotalMl: Interval = { min: 0, central: 0, max: 0 };
  const co2Acc: Interval = { min: 0, central: 0, max: 0 };
  const variance: VarianceShares = { model: 0, usage: 0, pue: 0, grid: 0 };

  let co2PartialWeight = 0;
  const co2MissingZones: string[] = [];

  for (const [zid, w] of norm) {
    const calc = perZone[zid];
    if (!calc) continue;
    energyWh.min += w * calc.energyWh.min;
    energyWh.central += w * calc.energyWh.central;
    energyWh.max += w * calc.energyWh.max;

    waterTotalMl.min += w * calc.waterTotalMl.min;
    waterTotalMl.central += w * calc.waterTotalMl.central;
    waterTotalMl.max += w * calc.waterTotalMl.max;

    variance.model += w * calc.variance.model;
    variance.usage += w * calc.variance.usage;
    variance.pue += w * calc.variance.pue;
    variance.grid += w * calc.variance.grid;

    if (calc.co2G) {
      co2Acc.min += w * calc.co2G.min;
      co2Acc.central += w * calc.co2G.central;
      co2Acc.max += w * calc.co2G.max;
      co2PartialWeight += w;
    } else {
      co2MissingZones.push(zid);
    }
  }

  return {
    energyWh,
    co2G: co2MissingZones.length === 0 && co2PartialWeight > 0 ? co2Acc : null,
    co2PartialWeight,
    co2MissingZones,
    waterTotalMl,
    variance,
  };
}

/**
 * Arrondit un nombre à `sig` chiffres significatifs (2 par défaut, jamais plus de 3)
 * et le formate en notation française (virgule décimale, espace fine pour les milliers).
 */
export function formatSigFr(value: number, sig = 2): string {
  if (!Number.isFinite(value)) return "—";
  if (value === 0) return "0";
  const abs = Math.abs(value);
  const precision = Math.min(3, Math.max(1, sig));
  const rounded = Number(abs.toPrecision(precision));
  const signed = value < 0 ? -rounded : rounded;

  let str: string;
  if (abs >= 1) {
    const decimals = Math.max(0, precision - Math.floor(Math.log10(abs)) - 1);
    str = signed.toLocaleString("fr-FR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: Math.min(2, decimals),
    });
  } else if (abs >= 0.01) {
    const decimals = Math.min(3, Math.max(1, -Math.floor(Math.log10(abs)) + precision - 1));
    str = signed.toLocaleString("fr-FR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: decimals,
    });
  } else {
    // Très petite valeur : 2 chiffres significatifs en notation décimale compacte ou scientifique FR
    const exp = signed.toExponential(precision - 1).replace(".", ",");
    return exp;
  }
  return str;
}

export interface ScaledInterval {
  min: number;
  central: number;
  max: number;
  unit: string;
}

/**
 * Convertit automatiquement les unités au-delà de 1 000 (Wh -> kWh, mL -> L, gCO₂eq -> kgCO₂eq).
 */
export function scaleUnitInterval(interval: Interval, unit: string): ScaledInterval {
  if (interval.max >= 1000) {
    if (unit === "Wh") {
      return {
        min: interval.min / 1000,
        central: interval.central / 1000,
        max: interval.max / 1000,
        unit: "kWh",
      };
    }
    if (unit === "mL") {
      return {
        min: interval.min / 1000,
        central: interval.central / 1000,
        max: interval.max / 1000,
        unit: "L",
      };
    }
    if (unit === "gCO₂eq" || unit === "gCO2eq") {
      return {
        min: interval.min / 1000,
        central: interval.central / 1000,
        max: interval.max / 1000,
        unit: "kgCO₂eq",
      };
    }
  }
  return { ...interval, unit };
}

export function formatRange(interval: Interval | null, unit: string, sig = 2): string {
  if (!interval) return "Non déterminable";
  const scaled = scaleUnitInterval(interval, unit);
  return `${formatSigFr(scaled.min, sig)} – ${formatSigFr(scaled.max, sig)} ${scaled.unit} · central ${formatSigFr(scaled.central, sig)} ${scaled.unit}`;
}

export function normalizeWeightsWithEdit(
  current: Record<string, number>,
  changedId: string,
  newValue: number,
  allZoneIds: string[]
): Record<string, number> {
  const clamped = Math.max(0, Math.min(1, newValue));
  const next: Record<string, number> = {};
  for (const id of allZoneIds) {
    next[id] = current[id] ?? 0;
  }
  const remaining = Math.max(0, 1 - clamped);
  const otherIds = allZoneIds.filter((id) => id !== changedId);
  const otherSum = otherIds.reduce((acc, id) => acc + (next[id] ?? 0), 0);

  next[changedId] = clamped;
  if (remaining === 0) {
    for (const id of otherIds) next[id] = 0;
  } else if (otherSum > 0) {
    for (const id of otherIds) {
      next[id] = ((next[id] ?? 0) / otherSum) * remaining;
    }
  }
  return next;
}

export const PROOF_LABELS: Record<ProofLevel, string> = {
  mesure: "Mesuré",
  declare: "Déclaré",
  rapporte: "Rapporté",
  modelise: "Modélisé",
  contexte: "Contexte",
  non_determinable: "Non déterminable",
};

export const PROOF_ICONS: Record<ProofLevel, string> = {
  mesure: "●",
  declare: "◆",
  rapporte: "▲",
  modelise: "◎",
  contexte: "▤",
  non_determinable: "⊘",
};
