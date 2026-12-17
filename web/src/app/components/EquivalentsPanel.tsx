import React, { useState } from "react";
import {
  formatSigFr,
  intervalFromMeasure,
  type Interval,
  type WeightedCalculation,
} from "../../core/calc";
import type { EquivalentItem, EquivalentsFile } from "../../core/schemas";
import { ProofBadge } from "./Charts";

interface Props {
  equivalents: EquivalentsFile;
  weighted: WeightedCalculation;
}

const METRIC_LABELS: Record<EquivalentItem["metric"], string> = {
  energy_wh: "⚡ Énergie",
  co2_g: "☁ CO₂",
  water_ml: "💧 Eau",
};

function computeEquivalentRatio(value: Interval | null, ref: Interval | null): Interval | null {
  if (!value || !ref || ref.min <= 0 || ref.central <= 0 || ref.max <= 0) return null;
  return {
    min: value.min / ref.max,
    central: value.central / ref.central,
    max: value.max / ref.min,
  };
}

export const EquivalentsPanel: React.FC<Props> = ({ equivalents, weighted }) => {
  const [category, setCategory] = useState<"numerique" | "quotidien">("numerique");
  const [showTable, setShowTable] = useState(false);

  const items = equivalents.items.filter((it) => it.category === category);

  const getMetricInterval = (metric: EquivalentItem["metric"]): Interval | null => {
    if (metric === "energy_wh") return weighted.energyWh;
    if (metric === "co2_g") return weighted.co2G;
    return weighted.waterTotalMl;
  };

  return (
    <section className="equivalents-panel" aria-label="Repères comparatifs en ordres de grandeur">
      <div className="section-head-row">
        <h3>Ordres de grandeur comparatifs</h3>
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
        Équivalences en fourchettes calculées sur l'estimation pondérée courante (sources ADEME /
        littérature).
      </p>

      <div className="segmented-control" role="tablist" aria-label="Type de repères">
        <button
          type="button"
          role="tab"
          aria-selected={category === "numerique"}
          className={category === "numerique" ? "seg-btn active" : "seg-btn"}
          onClick={() => setCategory("numerique")}
        >
          Usages numériques
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={category === "quotidien"}
          className={category === "quotidien" ? "seg-btn active" : "seg-btn"}
          onClick={() => setCategory("quotidien")}
        >
          Repères du quotidien
        </button>
      </div>

      <ul className="equiv-list">
        {items.map((item) => {
          const val = getMetricInterval(item.metric);
          const ref = intervalFromMeasure(item.reference_value);
          const ratio = computeEquivalentRatio(val, ref);
          return (
            <li key={item.id} className="equiv-card">
              <div className="equiv-head">
                <span className="equiv-metric">{METRIC_LABELS[item.metric]}</span>
                <ProofBadge proof={ratio ? item.reference_value.proof : "non_determinable"} />
              </div>
              <div className="equiv-value">
                {ratio ? (
                  <>
                    <strong>
                      {formatSigFr(ratio.min, 2)} – {formatSigFr(ratio.max, 2)}
                    </strong>{" "}
                    {item.unit_label}{" "}
                    <span className="subtext">(central : {formatSigFr(ratio.central, 2)})</span>
                  </>
                ) : (
                  <span className="nd-text">Non déterminable</span>
                )}
              </div>
              {item.scope_warning && (
                <p className="equiv-warning" role="note">
                  ⚠ {item.scope_warning}
                </p>
              )}
            </li>
          );
        })}
      </ul>

      {category === "numerique" && (
        <p className="subtext equiv-water-note" role="note">
          💧 <strong>Eau (usages numériques) :</strong> {equivalents.digital_water_notice}
        </p>
      )}

      {showTable && (
        <table className="data-table compact-table">
          <caption>Tableau des équivalences ({category === "numerique" ? "usages numériques" : "repères quotidiens"})</caption>
          <thead>
            <tr>
              <th scope="col">Grandeur</th>
              <th scope="col">Repère</th>
              <th scope="col">Fourchette équivalente</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const ratio = computeEquivalentRatio(
                getMetricInterval(item.metric),
                intervalFromMeasure(item.reference_value)
              );
              return (
                <tr key={item.id}>
                  <td>{METRIC_LABELS[item.metric]}</td>
                  <th scope="row">{item.label}</th>
                  <td>
                    {ratio
                      ? `${formatSigFr(ratio.min, 2)} – ${formatSigFr(ratio.max, 2)} ${item.unit_label} (central ${formatSigFr(ratio.central, 2)})`
                      : "Non déterminable"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
};
