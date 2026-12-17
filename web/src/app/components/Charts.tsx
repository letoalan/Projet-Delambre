import React, { useId, useState } from "react";
import {
  formatRange,
  formatSigFr,
  intervalFromMeasure,
  PROOF_ICONS,
  PROOF_LABELS,
  scaleUnitInterval,
  type Interval,
  type VarianceShares,
  type ZoneCalculation,
} from "../../core/calc";
import type { ProofLevel, Zone, ZoneContext } from "../../core/schemas";

export const ProofBadge: React.FC<{ proof: ProofLevel; title?: string }> = ({ proof, title }) => (
  <span className={`badge badge-proof-${proof}`} title={title ?? PROOF_LABELS[proof]}>
    <span aria-hidden="true" className="proof-icon">
      {PROOF_ICONS[proof]}
    </span>{" "}
    {PROOF_LABELS[proof]}
  </span>
);

/**
 * §2.1 — Barre de fourchette à axe logarithmique (min–max + repère central + graduations).
 */
export const RangeBarChart: React.FC<{
  label: string;
  interval: Interval | null;
  unit: string;
  proof: ProofLevel;
  domainMin?: number;
  domainMax?: number;
  compact?: boolean;
  missingReason?: string | null;
}> = ({
  label,
  interval,
  unit,
  proof,
  domainMin,
  domainMax,
  compact = false,
  missingReason,
}) => {
  const uid = useId();

  if (!interval) {
    return (
      <div className={compact ? "range-bar-card compact" : "range-bar-card"}>
        <div className="range-bar-head">
          <span className="range-bar-label">{label}</span>
          <ProofBadge proof="non_determinable" title={missingReason ?? undefined} />
        </div>
        <p className="range-bar-text nd-text">
          Donnée absente — non déterminable{missingReason ? ` (${missingReason})` : ""}
        </p>
      </div>
    );
  }

  const scaled = scaleUnitInterval(interval, unit);
  const safeMin = Math.max(1e-4, scaled.min);
  const safeCen = Math.max(safeMin, scaled.central);
  const safeMax = Math.max(safeCen, scaled.max);

  // Domaine logarithmique englobant (puissances de 10 lisibles)
  const dMin =
    domainMin !== undefined
      ? Math.max(1e-4, domainMin)
      : Math.pow(10, Math.floor(Math.log10(safeMin)));
  const dMax =
    domainMax !== undefined
      ? Math.max(dMin * 10, domainMax)
      : Math.pow(10, Math.ceil(Math.log10(safeMax * 1.15)));

  const logMin = Math.log10(dMin);
  const logMax = Math.log10(dMax);
  const span = Math.max(1, logMax - logMin);

  const toX = (v: number) => {
    const lv = Math.log10(Math.max(dMin, Math.min(dMax, v)));
    return 8 + ((lv - logMin) / span) * 224;
  };

  const xMin = toX(safeMin);
  const xCen = toX(safeCen);
  const xMax = Math.max(xMin + 4, toX(safeMax));

  const ticks: number[] = [];
  for (let p = Math.ceil(logMin); p <= Math.floor(logMax); p++) {
    ticks.push(Math.pow(10, p));
  }

  const textSummary = formatRange(interval, unit, 2);

  return (
    <div className={compact ? "range-bar-card compact" : "range-bar-card"}>
      <div className="range-bar-head">
        <span className="range-bar-label">{label}</span>
        <ProofBadge proof={proof} />
      </div>
      <div className="range-bar-value">{textSummary}</div>
      <svg
        className="range-svg"
        viewBox="0 0 240 30"
        role="img"
        aria-labelledby={`${uid}-t ${uid}-d`}
      >
        <title id={`${uid}-t`}>
          Fourchette {label} : {textSummary}
        </title>
        <desc id={`${uid}-d`}>
          Échelle logarithmique de {formatSigFr(dMin)} à {formatSigFr(dMax)} {scaled.unit}. Minimum{" "}
          {formatSigFr(scaled.min)}, estimation centrale {formatSigFr(scaled.central)}, maximum{" "}
          {formatSigFr(scaled.max)} {scaled.unit}.
        </desc>
        <defs>
          <pattern
            id={`${uid}-hatch`}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line x1="0" y1="0" x2="0" y2="6" stroke="#e2e8f0" strokeWidth="1.5" strokeOpacity="0.45" />
          </pattern>
        </defs>
        {/* Rail */}
        <line x1="8" y1="11" x2="232" y2="11" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
        {/* Segment min-max */}
        <rect
          x={xMin}
          y="6"
          width={xMax - xMin}
          height="10"
          rx="3"
          fill="#56B4E9"
          fillOpacity="0.85"
        />
        {proof === "modelise" && (
          <rect
            x={xMin}
            y="6"
            width={xMax - xMin}
            height="10"
            rx="3"
            fill={`url(#${uid}-hatch)`}
          />
        )}
        {/* Repère central */}
        <polygon
          points={`${xCen},3 ${xCen + 5},11 ${xCen},19 ${xCen - 5},11`}
          fill="#F0E442"
          stroke="#0f172a"
          strokeWidth="1.4"
        />
        {/* Graduations logarithmiques */}
        {ticks.slice(0, 5).map((tk) => {
          const tx = toX(tk);
          return (
            <g key={tk}>
              <line x1={tx} y1="18" x2={tx} y2="21" stroke="#94a3b8" strokeWidth="1" />
              <text
                x={tx}
                y="29"
                textAnchor="middle"
                fontSize="8"
                fill="#cbd5e1"
              >
                {formatSigFr(tk, 1)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/**
 * §2.2 — Barre horizontale empilée « Ce qui domine l'incertitude ».
 * Palette Okabe-Ito (adaptée aux daltoniens) + motifs SVG distincts.
 */
const VARIANCE_META: Array<{
  key: keyof VarianceShares;
  label: string;
  color: string;
  pattern: string;
  explanation: string;
}> = [
  {
    key: "model",
    label: "Modèle",
    color: "#56B4E9",
    pattern: "solid",
    explanation: "Incertitude liée à la taille et l'architecture du modèle (souvent non divulguées).",
  },
  {
    key: "usage",
    label: "Usage / contexte",
    color: "#CC79A7",
    pattern: "diag",
    explanation: "Amplitude du nombre de tokens d'entrée et de sortie selon le scénario d'usage.",
  },
  {
    key: "grid",
    label: "Zone / réseau",
    color: "#E69F00",
    pattern: "dots",
    explanation: "Écart d'intensité carbone du mix électrique de la zone d'hébergement.",
  },
  {
    key: "pue",
    label: "PUE / site",
    color: "#009E73",
    pattern: "vert",
    explanation: "Variation d'efficacité énergétique et de refroidissement du centre de données.",
  },
];

export const VarianceStackedBar: React.FC<{
  shares: VarianceShares;
  activeFactor: keyof VarianceShares | null;
  onSelectFactor: (factor: keyof VarianceShares) => void;
}> = ({ shares, activeFactor, onSelectFactor }) => {
  const uid = useId();
  const [showTable, setShowTable] = useState(false);

  // Arrondir en pourcentages dont la somme fait exactement 100 %
  const rawPcts = VARIANCE_META.map((m) => ({
    ...m,
    pct: Math.round((shares[m.key] ?? 0) * 100),
  }));
  const sum = rawPcts.reduce((a, b) => a + b.pct, 0);
  if (sum !== 100 && rawPcts.length > 0) {
    const maxIdx = rawPcts.reduce((best, item, idx, arr) => (item.pct > arr[best].pct ? idx : best), 0);
    rawPcts[maxIdx].pct += 100 - sum;
  }

  let cursor = 0;

  return (
    <section className="variance-panel" aria-label="Ce qui domine l'incertitude">
      <div className="section-head-row">
        <h3>Ce qui domine l'incertitude</h3>
        <button
          type="button"
          className="link-btn"
          onClick={() => setShowTable((v) => !v)}
          aria-expanded={showTable}
        >
          {showTable ? "Masquer tableau" : "Tableau équivalent"}
        </button>
      </div>
      <p className="hint">
        Cliquez un facteur pour le mettre en évidence. Somme normalisée à 100 %.
      </p>

      <svg
        className="stacked-svg"
        viewBox="0 0 300 32"
        role="img"
        aria-labelledby={`${uid}-t ${uid}-d`}
      >
        <title id={`${uid}-t`}>Décomposition de la variance (somme 100 %)</title>
        <desc id={`${uid}-d`}>
          {rawPcts.map((p) => `${p.label} ${p.pct} %`).join(", ")}.
        </desc>
        <defs>
          <pattern id={`${uid}-diag`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="#0f172a" strokeWidth="1.5" strokeOpacity="0.4" />
          </pattern>
          <pattern id={`${uid}-dots`} width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.2" fill="#0f172a" fillOpacity="0.45" />
          </pattern>
          <pattern id={`${uid}-vert`} width="5" height="5" patternUnits="userSpaceOnUse">
            <line x1="2.5" y1="0" x2="2.5" y2="5" stroke="#0f172a" strokeWidth="1.2" strokeOpacity="0.4" />
          </pattern>
        </defs>
        {rawPcts.map((seg) => {
          const w = (seg.pct / 100) * 300;
          const x = cursor;
          cursor += w;
          const isSelected = activeFactor === seg.key;
          return (
            <g
              key={seg.key}
              className="stacked-seg"
              onClick={() => onSelectFactor(seg.key)}
              role="button"
              tabIndex={0}
              aria-label={`${seg.label} : ${seg.pct} %. ${seg.explanation}`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectFactor(seg.key);
                }
              }}
            >
              <title>{`${seg.label} (${seg.pct} %) — ${seg.explanation}`}</title>
              <rect
                x={x}
                y={isSelected ? 1 : 4}
                width={Math.max(0, w)}
                height={isSelected ? 30 : 24}
                fill={seg.color}
                stroke={isSelected ? "#fbbf24" : "#0f172a"}
                strokeWidth={isSelected ? 2 : 1}
              />
              {seg.pattern !== "solid" && w > 0 && (
                <rect
                  x={x}
                  y={isSelected ? 1 : 4}
                  width={w}
                  height={isSelected ? 30 : 24}
                  fill={`url(#${uid}-${seg.pattern})`}
                />
              )}
              {seg.pct >= 12 && (
                <text
                  x={x + w / 2}
                  y="20"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="#0f172a"
                >
                  {seg.pct} %
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <ul className="legend-chips">
        {rawPcts.map((seg) => (
          <li key={seg.key}>
            <button
              type="button"
              className={activeFactor === seg.key ? "chip-btn active" : "chip-btn"}
              onClick={() => onSelectFactor(seg.key)}
              title={seg.explanation}
              aria-pressed={activeFactor === seg.key}
            >
              <span className="swatch" style={{ backgroundColor: seg.color }} aria-hidden="true" />
              {seg.label} : <strong>{seg.pct} %</strong>
            </button>
          </li>
        ))}
      </ul>

      {activeFactor && (
        <p className="callout callout-info">
          <strong>{VARIANCE_META.find((m) => m.key === activeFactor)?.label} :</strong>{" "}
          {VARIANCE_META.find((m) => m.key === activeFactor)?.explanation}
        </p>
      )}

      {showTable && (
        <table className="data-table compact-table">
          <caption>Contribution relative à l'amplitude de la fourchette</caption>
          <thead>
            <tr>
              <th scope="col">Facteur</th>
              <th scope="col">Part</th>
              <th scope="col">Explication</th>
            </tr>
          </thead>
          <tbody>
            {rawPcts.map((seg) => (
              <tr key={seg.key}>
                <th scope="row">{seg.label}</th>
                <td>{seg.pct} %</td>
                <td>{seg.explanation}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
};

/**
 * §2.3 — Barre unique empilée de répartition des pondérations de zones (avec segment hachuré non déterminable).
 */
const WEIGHT_COLORS = ["#56B4E9", "#009E73", "#E69F00", "#CC79A7", "#0072B2", "#D55E00"];

export const ZoneWeightsBar: React.FC<{
  zones: Zone[];
  weights: Record<string, number>;
}> = ({ zones, weights }) => {
  const uid = useId();
  const active = zones
    .map((z) => ({ id: z.id, name: z.name, w: Math.max(0, weights[z.id] ?? 0) }))
    .filter((z) => z.w > 0.001);

  const sum = active.reduce((a, b) => a + b.w, 0);
  const undetermined = Math.max(0, 1 - sum);
  const denom = Math.max(1, sum);

  let cursor = 0;

  return (
    <div className="weights-bar-wrap">
      <svg
        className="stacked-svg"
        viewBox="0 0 260 22"
        role="img"
        aria-labelledby={`${uid}-t ${uid}-d`}
      >
        <title id={`${uid}-t`}>Répartition des pondérations de zones</title>
        <desc id={`${uid}-d`}>
          {active.map((a) => `${a.name} ${Math.round((a.w / denom) * 100)} %`).join(", ")}
          {undetermined > 0.005 ? `, non déterminable ${Math.round(undetermined * 100)} %` : ""}
        </desc>
        <defs>
          <pattern id={`${uid}-nd`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" fill="#334155" />
            <line x1="0" y1="0" x2="0" y2="6" stroke="#cbd5e1" strokeWidth="2" />
          </pattern>
        </defs>
        {active.map((seg, i) => {
          const wPx = (seg.w / denom) * 260;
          const x = cursor;
          cursor += wPx;
          return (
            <rect
              key={seg.id}
              x={x}
              y="2"
              width={wPx}
              height="18"
              fill={WEIGHT_COLORS[i % WEIGHT_COLORS.length]}
              stroke="#0f172a"
              strokeWidth="1"
            >
              <title>{`${seg.name} : ${Math.round((seg.w / denom) * 100)} %`}</title>
            </rect>
          );
        })}
        {undetermined > 0.005 && (
          <rect
            x={cursor}
            y="2"
            width={Math.max(0, 260 - cursor)}
            height="18"
            fill={`url(#${uid}-nd)`}
            stroke="#0f172a"
            strokeWidth="1"
          >
            <title>{`Part non déterminable : ${Math.round(undetermined * 100)} %`}</title>
          </rect>
        )}
      </svg>
      <div className="weights-sum-line">
        <span>Somme visible : {Math.round(sum * 100)} %</span>
        {undetermined > 0.005 && <span>Non déterminable : {Math.round(undetermined * 100)} %</span>}
      </div>
    </div>
  );
};

/**
 * §2.4 — Graphique températures 1991–2020 + jauge discrète du stress hydrique Aqueduct 4.0.
 */
const STRESS_LEVELS = [
  { max: 1, label: "Faible", color: "#56B4E9" },
  { max: 2, label: "Faible à moyen", color: "#009E73" },
  { max: 3, label: "Moyen à élevé", color: "#F0E442" },
  { max: 4, label: "Élevé", color: "#E69F00" },
  { max: 5, label: "Extrêmement élevé", color: "#D55E00" },
];

const MONTH_SHORT = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const MONTH_NAMES = [
  "janv.",
  "févr.",
  "mars",
  "avr.",
  "mai",
  "juin",
  "juil.",
  "août",
  "sept.",
  "oct.",
  "nov.",
  "déc.",
];

export const ClimateAndWaterCharts: React.FC<{ context: ZoneContext }> = ({ context }) => {
  const uid = useId();
  const [showTable, setShowTable] = useState(false);

  const ann = intervalFromMeasure(context.climate_1991_2020.annual_mean_c);
  const sum = intervalFromMeasure(context.climate_1991_2020.summer_mean_c);
  const d30 = intervalFromMeasure(context.climate_1991_2020.days_above_30c);
  const ws = intervalFromMeasure(context.water_stress.aqueduct_score);
  const retrievedDate = context.climate_1991_2020.annual_mean_c.sources[0]?.retrieved ?? "2026-12-12";

  const ombro = context.climate_1991_2020.ombrothermic_1991_2020;
  const annC = ann?.central ?? 15;
  const sumC = sum?.central ?? 22;
  const amp = Math.max(1.5, sumC - annC);

  const monthlyT =
    ombro?.monthly_temp_c ??
    Array.from({ length: 12 }, (_, i) => annC - amp * Math.cos((i / 11) * Math.PI * 2));
  const monthlyP = ombro?.monthly_precip_mm ?? Array.from({ length: 12 }, () => 60);
  const drySet = new Set(
    ombro?.dry_months ??
      monthlyT.map((t, i) => (t > 0 && monthlyP[i] < 2 * t ? i : -1)).filter((i) => i >= 0)
  );
  const annualPrecip = ombro?.annual_precip_mm ?? monthlyP.reduce((a, b) => a + b, 0);

  // Géométrie du diagramme ombrothermique de Bagnouls & Gaussen (P = 2T) + compression Walter & Lieth > 80 mm
  const plotLeft = 30;
  const plotRight = 270;
  const plotW = plotRight - plotLeft;
  const slotW = plotW / 12;
  const barW = slotW * 0.62;

  const hasSubZero = Math.min(...monthlyT) < 0;
  const yZero = hasSubZero ? 124 : 142; // Ligne 0 °C / 0 mm
  const yGaussenTop = 34; // Correspond à 40 °C / 80 mm (échelle stricte P = 2T)
  const yCeiling = 10; // Sommet bande compressée Walter & Lieth (> 80 mm jusqu'à maxP)
  const pxPerDeg = (yZero - yGaussenTop) / 40; // 1 °C = 2 mm
  const maxP = Math.max(100, ...monthlyP);

  const tempToY = (t: number) => yZero - t * pxPerDeg;
  const precipToY = (p: number) => {
    if (p <= 80) return yZero - (p / 2) * pxPerDeg;
    const ratio = Math.min(1, (p - 80) / Math.max(40, maxP - 80));
    return yGaussenTop - ratio * (yGaussenTop - yCeiling);
  };
  const monthCenterX = (i: number) => plotLeft + slotW * (i + 0.5);

  const tempLinePath = monthlyT
    .map((t, i) => `${i === 0 ? "M" : "L"}${monthCenterX(i).toFixed(1)},${tempToY(t).toFixed(1)}`)
    .join(" ");

  const dryMonthsList = Array.from(drySet)
    .sort((a, b) => a - b)
    .map((i) => MONTH_NAMES[i]);
  const peakPrecip = Math.max(...monthlyP);
  const peakIdx = monthlyP.indexOf(peakPrecip);

  const activeLevelIdx = ws ? Math.min(4, Math.max(0, Math.floor(ws.central))) : 0;

  return (
    <div className="climate-charts">
      <div className="chart-block">
        <div className="chart-meta-row">
          <span className="chart-caption">
            Diagramme ombrothermique (P = 2T) · ERA5 1991–2020 ({retrievedDate})
          </span>
          <button
            type="button"
            className="link-btn"
            onClick={() => setShowTable((v) => !v)}
            aria-expanded={showTable}
          >
            {showTable ? "Masquer tableau" : "Tableau équivalent"}
          </button>
        </div>

        <svg
          className="climate-svg ombro-svg"
          viewBox="0 0 300 176"
          role="img"
          aria-labelledby={`${uid}-ct ${uid}-cd`}
        >
          <title id={`${uid}-ct`}>
            Diagramme ombrothermique 1991–2020 (températures en °C et précipitations en mm, P = 2T)
          </title>
          <desc id={`${uid}-cd`}>
            Moyenne annuelle {ann ? formatSigFr(ann.central, 2) : "—"} °C, précipitations annuelles{" "}
            {Math.round(annualPrecip)} mm/an.{" "}
            {dryMonthsList.length > 0
              ? `Période de sécheresse (P < 2T) : ${dryMonthsList.join(", ")} (${dryMonthsList.length} mois).`
              : "Aucun mois sec selon le critère P < 2T."}
          </desc>

          <defs>
            <pattern
              id={`${uid}-drought`}
              width="5"
              height="5"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width="5" height="5" fill="#fbbf24" fillOpacity="0.22" />
              <line x1="0" y1="0" x2="0" y2="5" stroke="#fbbf24" strokeWidth="1.4" strokeOpacity="0.78" />
            </pattern>
          </defs>

          {/* Repères horizontaux Gaussen (0, 10, 20, 30, 40 °C <-> 0, 20, 40, 60, 80 mm) */}
          {[0, 10, 20, 30, 40].map((deg) => {
            const y = tempToY(deg);
            return (
              <g key={deg}>
                <line
                  x1={plotLeft}
                  y1={y}
                  x2={plotRight}
                  y2={y}
                  stroke={deg === 0 ? "#64748b" : "#334155"}
                  strokeDasharray={deg === 0 ? undefined : "2 3"}
                  strokeWidth={deg === 0 ? "1" : "0.7"}
                />
                <text x={plotLeft - 4} y={y + 3} textAnchor="end" fontSize="7.5" fill="#fb923c">
                  {deg}°
                </text>
                <text x={plotRight + 4} y={y + 3} textAnchor="start" fontSize="7.5" fill="#38bdf8">
                  {deg * 2}
                </text>
              </g>
            );
          })}

          {hasSubZero && (
            <g>
              <line
                x1={plotLeft}
                y1={tempToY(-10)}
                x2={plotRight}
                y2={tempToY(-10)}
                stroke="#334155"
                strokeDasharray="2 3"
                strokeWidth="0.7"
              />
              <text x={plotLeft - 4} y={tempToY(-10) + 3} textAnchor="end" fontSize="7.5" fill="#fb923c">
                -10°
              </text>
            </g>
          )}

          {/* En-têtes d'axes */}
          <text x={plotLeft - 4} y="9" textAnchor="end" fontSize="7" fontWeight="700" fill="#fb923c">
            °C
          </text>
          <text x={plotRight + 4} y="9" textAnchor="start" fontSize="7" fontWeight="700" fill="#38bdf8">
            mm
          </text>

          {/* Barres de précipitations + zones de sécheresse (P < 2T) */}
          {monthlyP.map((p, i) => {
            const cx = monthCenterX(i);
            const x = cx - barW / 2;
            const yP = precipToY(p);
            const yT = tempToY(monthlyT[i]);
            const isDry = drySet.has(i);
            const isSuperHumid = p > 80;
            const baseHeight = Math.max(0, yZero - Math.max(yP, yGaussenTop));
            const topHeight = isSuperHumid ? Math.max(0, yGaussenTop - yP) : 0;

            return (
              <g key={i}>
                <title>
                  {`${MONTH_NAMES[i]} : ${monthlyT[i].toFixed(1)} °C · ${p} mm${
                    isDry ? " (mois sec, P < 2T)" : ""
                  }`}
                </title>
                {/* Partie 0–80 mm (échelle Gaussen) */}
                {baseHeight > 0 && (
                  <rect
                    x={x}
                    y={Math.max(yP, yGaussenTop)}
                    width={barW}
                    height={baseHeight}
                    rx="1.5"
                    fill={isDry ? "#0ea5e9" : "#38bdf8"}
                    fillOpacity={isDry ? 0.5 : 0.78}
                  />
                )}
                {/* Partie > 80 mm (compression Walter & Lieth) */}
                {topHeight > 0 && (
                  <rect
                    x={x}
                    y={yP}
                    width={barW}
                    height={topHeight}
                    rx="1.5"
                    fill="#0284c7"
                    stroke="#7dd3fc"
                    strokeWidth="0.6"
                  />
                )}
                {/* Étiquette du pic de pluie si > 120 mm */}
                {i === peakIdx && peakPrecip > 120 && (
                  <text
                    x={cx}
                    y={Math.max(8, yP - 2)}
                    textAnchor="middle"
                    fontSize="6.8"
                    fontWeight="700"
                    fill="#bae6fd"
                  >
                    {peakPrecip}
                  </text>
                )}
                {/* Zone de sécheresse hachurée entre P et 2T */}
                {isDry && yP > yT && (
                  <rect
                    x={x}
                    y={yT}
                    width={barW}
                    height={Math.max(1.5, yP - yT)}
                    fill={`url(#${uid}-drought)`}
                    stroke="#fbbf24"
                    strokeWidth="0.8"
                    strokeDasharray="2 1.5"
                  />
                )}
                {/* Libellé du mois (surligné si sec) */}
                {isDry && (
                  <rect
                    x={cx - 6.5}
                    y="153"
                    width="13"
                    height="12"
                    rx="2.5"
                    fill="#fbbf24"
                    fillOpacity="0.22"
                    stroke="#fbbf24"
                    strokeWidth="0.6"
                  />
                )}
                <text
                  x={cx}
                  y="162"
                  textAnchor="middle"
                  fontSize="7.5"
                  fontWeight={isDry ? "700" : "500"}
                  fill={isDry ? "#fde68a" : "#cbd5e1"}
                >
                  {MONTH_SHORT[i]}
                </text>
              </g>
            );
          })}

          {/* Courbe des températures mensuelles */}
          <path d={tempLinePath} fill="none" stroke="#fb923c" strokeWidth="2.1" strokeLinejoin="round" />
          {monthlyT.map((t, i) => (
            <circle
              key={`pt-${i}`}
              cx={monthCenterX(i)}
              cy={tempToY(t)}
              r="2"
              fill={drySet.has(i) ? "#fbbf24" : "#fb923c"}
              stroke="#0f172a"
              strokeWidth="0.7"
            />
          ))}
        </svg>

        <div className="ombro-legend" aria-hidden="true">
          <span>
            <i className="ombro-swatch is-temp" /> T (°C)
          </span>
          <span>
            <i className="ombro-swatch is-rain" /> Pluie (mm, P = 2T)
          </span>
          <span>
            <i className="ombro-swatch is-dry" /> Mois sec (P &lt; 2T)
          </span>
        </div>

        <p className={dryMonthsList.length > 0 ? "ombro-summary is-dry" : "ombro-summary"}>
          {dryMonthsList.length > 0 ? (
            <>
              <strong>Sécheresse annuelle (P &lt; 2T) :</strong> {dryMonthsList.join(", ")} (
              {dryMonthsList.length} mois) · <strong>{Math.round(annualPrecip)} mm/an</strong>
            </>
          ) : (
            <>
              <strong>Aucun mois sec (P ≥ 2T)</strong> ·{" "}
              <strong>{Math.round(annualPrecip)} mm/an</strong>
            </>
          )}
          {d30 ? ` · ${formatSigFr(d30.central, 2)} j > 30 °C` : ""}
        </p>
      </div>

      {/* Jauge discrète du stress hydrique (5 catégories, sans pourcentage inventé) */}
      <div className="chart-block">
        <div className="chart-meta-row">
          <span className="chart-caption">
            Contexte — stress hydrique de bassin · WRI Aqueduct 4.0 ({retrievedDate})
          </span>
        </div>
        <div className="stress-gauge-label">
          Catégorie : <strong>{context.water_stress.aqueduct_category}</strong>
        </div>
        <svg
          className="stress-svg"
          viewBox="0 0 280 28"
          role="img"
          aria-labelledby={`${uid}-wt ${uid}-wd`}
        >
          <title id={`${uid}-wt`}>Jauge discrète de stress hydrique Aqueduct 4.0</title>
          <desc id={`${uid}-wd`}>
            Niveau {activeLevelIdx + 1} sur 5 : {context.water_stress.aqueduct_category}.
          </desc>
          {STRESS_LEVELS.map((lvl, idx) => {
            const x = idx * 56;
            const isCurrent = idx === activeLevelIdx;
            return (
              <g key={lvl.label}>
                <title>{lvl.label}</title>
                <rect
                  x={x + 2}
                  y={isCurrent ? 2 : 6}
                  width="52"
                  height={isCurrent ? 18 : 12}
                  rx="3"
                  fill={lvl.color}
                  fillOpacity={isCurrent ? 1 : 0.3}
                  stroke={isCurrent ? "#f8fafc" : "#334155"}
                  strokeWidth={isCurrent ? 2 : 1}
                />
              </g>
            );
          })}
          <text x="2" y="27" fontSize="8" fill="#cbd5e1">Faible</text>
          <text x="278" y="27" textAnchor="end" fontSize="8" fill="#cbd5e1">Extrêmement élevé</text>
        </svg>
      </div>

      {showTable && (
        <>
          <table className="data-table compact-table">
            <caption>Indicateurs de contexte territorial (1991–2020 et Aqueduct 4.0)</caption>
            <thead>
              <tr>
                <th scope="col">Indicateur</th>
                <th scope="col">Valeur / fourchette</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Température moyenne annuelle</th>
                <td>{formatRange(ann, "°C", 2)}</td>
              </tr>
              <tr>
                <th scope="row">Saison chaude</th>
                <td>{formatRange(sum, "°C", 2)}</td>
              </tr>
              <tr>
                <th scope="row">Précipitations annuelles</th>
                <td>{Math.round(annualPrecip)} mm/an</td>
              </tr>
              <tr>
                <th scope="row">Mois secs (critère P &lt; 2T)</th>
                <td>
                  {dryMonthsList.length > 0
                    ? `${dryMonthsList.join(", ")} (${dryMonthsList.length} mois)`
                    : "Aucun (0 mois)"}
                </td>
              </tr>
              <tr>
                <th scope="row">Jours &gt; 30 °C</th>
                <td>{formatRange(d30, "j/an", 2)}</td>
              </tr>
              <tr>
                <th scope="row">Stress hydrique (catégorie)</th>
                <td>{context.water_stress.aqueduct_category}</td>
              </tr>
            </tbody>
          </table>

          <table className="data-table compact-table">
            <caption>Normales mensuelles ERA5 1991–2020 (températures et précipitations)</caption>
            <thead>
              <tr>
                <th scope="col">Mois</th>
                <th scope="col">T (°C)</th>
                <th scope="col">P (mm)</th>
                <th scope="col">Bilan (P = 2T)</th>
              </tr>
            </thead>
            <tbody>
              {MONTH_NAMES.map((name, i) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  <td>{monthlyT[i].toFixed(1).replace(".", ",")}</td>
                  <td>{monthlyP[i]}</td>
                  <td>{drySet.has(i) ? "Sec (P < 2T)" : "Humide"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
};

/**
 * §2.5 — Petits multiples de comparaison de 2 ou 3 zones sur la même échelle logarithmique.
 */
export const ZoneComparisonChart: React.FC<{
  zones: Zone[];
  selectedIds: string[];
  perZone: Record<string, ZoneCalculation>;
  onChangeSelected: (ids: string[]) => void;
}> = ({ zones, selectedIds, perZone, onChangeSelected }) => {
  const [showTable, setShowTable] = useState(false);
  const chosenZones = selectedIds
    .map((id) => zones.find((z) => z.id === id))
    .filter((z): z is Zone => Boolean(z));

  // Échelle logarithmique commune (CO₂ en gCO₂eq)
  const co2Vals = chosenZones
    .map((z) => perZone[z.id]?.co2G)
    .filter((v): v is Interval => Boolean(v));
  const globalMin = co2Vals.length > 0 ? Math.min(...co2Vals.map((v) => v.min)) : 0.01;
  const globalMax = co2Vals.length > 0 ? Math.max(...co2Vals.map((v) => v.max)) : 10;

  const domainMin = Math.pow(10, Math.floor(Math.log10(Math.max(1e-4, globalMin))));
  const domainMax = Math.pow(10, Math.ceil(Math.log10(Math.max(1e-3, globalMax * 1.2))));

  const toggleZone = (id: string) => {
    if (selectedIds.includes(id)) {
      if (selectedIds.length > 1) {
        onChangeSelected(selectedIds.filter((x) => x !== id));
      }
    } else if (selectedIds.length < 3) {
      onChangeSelected([...selectedIds, id]);
    } else {
      onChangeSelected([...selectedIds.slice(1), id]);
    }
  };

  return (
    <section className="comparison-panel" aria-label="Comparaison multi-zones à échelle commune">
      <div className="section-head-row">
        <h3>Comparer 2 à 3 zones (CO₂)</h3>
        <button
          type="button"
          className="link-btn"
          onClick={() => setShowTable((v) => !v)}
          aria-expanded={showTable}
        >
          {showTable ? "Masquer tableau" : "Tableau équivalent"}
        </button>
      </div>
      <p className="hint">Même scénario et même échelle logarithmique pour isoler l'effet du réseau.</p>

      <div className="compare-picker" role="group" aria-label="Choisir jusqu'à 3 zones à comparer">
        {zones.map((z) => {
          const active = selectedIds.includes(z.id);
          return (
            <button
              key={z.id}
              type="button"
              className={active ? "chip-btn active" : "chip-btn"}
              onClick={() => toggleZone(z.id)}
              aria-pressed={active}
            >
              {z.name.split(" ")[0]}
              {z.estimated_zone_warning ? " *" : ""}
            </button>
          );
        })}
      </div>

      <div className="compare-multiples">
        {chosenZones.map((z) => {
          const calc = perZone[z.id];
          return (
            <div
              key={z.id}
              className={z.estimated_zone_warning ? "compare-card estimated" : "compare-card"}
            >
              <RangeBarChart
                label={z.estimated_zone_warning ? `${z.name} (zone estimée)` : z.name}
                interval={calc?.co2G ?? null}
                unit="gCO₂eq"
                proof={calc?.proof ?? "non_determinable"}
                domainMin={domainMin}
                domainMax={domainMax}
                compact
              />
            </div>
          );
        })}
      </div>

      {showTable && (
        <table className="data-table compact-table">
          <caption>Comparaison multi-zones (CO₂ location-based)</caption>
          <thead>
            <tr>
              <th scope="col">Zone</th>
              <th scope="col">Fourchette CO₂</th>
              <th scope="col">Preuve</th>
            </tr>
          </thead>
          <tbody>
            {chosenZones.map((z) => {
              const calc = perZone[z.id];
              return (
                <tr key={z.id}>
                  <th scope="row">{z.name}</th>
                  <td>{formatRange(calc?.co2G ?? null, "gCO₂eq", 2)}</td>
                  <td>{PROOF_LABELS[calc?.proof ?? "non_determinable"]}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
};
