import React from "react";
import type { VarianceShares } from "../../core/calc";

interface Props {
  shares: VarianceShares;
  title?: string;
}

const ITEMS: Array<{ key: keyof VarianceShares; label: string; pattern: string }> = [
  { key: "model", label: "Famille / taille de modèle", pattern: "var-model" },
  { key: "usage", label: "Usage et volume de tokens", pattern: "var-usage" },
  { key: "grid", label: "Intensité carbone du réseau", pattern: "var-grid" },
  { key: "pue", label: "Efficacité du centre (PUE)", pattern: "var-pue" },
];

export const VariancePanel: React.FC<Props> = ({
  shares,
  title = "Décomposition de l'incertitude",
}) => {
  return (
    <section className="variance-panel" aria-label={title}>
      <h3>{title}</h3>
      <p className="hint">
        Part relative de chaque facteur dans l'amplitude [min – max] (analyse univariée).
      </p>
      <ul className="variance-list">
        {ITEMS.map((item) => {
          const pct = Math.round(shares[item.key] * 100);
          return (
            <li key={item.key} className="variance-item">
              <div className="variance-label-row">
                <span>{item.label}</span>
                <strong>{pct} %</strong>
              </div>
              <div className="variance-track" role="presentation">
                <div
                  className={`variance-fill ${item.pattern}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
