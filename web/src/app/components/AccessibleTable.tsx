import React from "react";
import { formatRange, type ZoneCalculation } from "../../core/calc";
import type { Zone } from "../../core/schemas";
import { ProofBadge } from "./Charts";

interface Props {
  zones: Zone[];
  perZone: Record<string, ZoneCalculation>;
  weights: Record<string, number>;
  activeZoneId: string;
  onSelectZone: (zoneId: string) => void;
}

export const AccessibleTable: React.FC<Props> = ({
  zones,
  perZone,
  weights,
  activeZoneId,
  onSelectZone,
}) => {
  return (
    <section className="table-view" aria-label="Tableau accessible des 10 zones">
      <div className="table-header">
        <h2>Tableau comparatif des 10 zones (inférence distante uniquement)</h2>
        <p className="hint">
          Alternative tabulaire complète du globe. Eau affichée en total unique (site + réseau).
          Comptabilité carbone <strong>location-based</strong>. Limite connue : l'hémisphère sud
          n'est représenté que par Sydney en v1.
        </p>
      </div>
      <div className="table-scroll">
        <table className="data-table">
          <caption>
            Estimation par fourchettes (notation française à 2 chiffres significatifs) pour chaque
            zone géographique
          </caption>
          <thead>
            <tr>
              <th scope="col">Zone</th>
              <th scope="col">Pondération</th>
              <th scope="col">Énergie</th>
              <th scope="col">CO₂ location-based</th>
              <th scope="col">Eau totale</th>
              <th scope="col">Preuve</th>
              <th scope="col">Dossier E3</th>
            </tr>
          </thead>
          <tbody>
            {zones.map((z) => {
              const calc = perZone[z.id];
              const w = Math.round((weights[z.id] ?? 0) * 100);
              const isSelected = z.id === activeZoneId;
              return (
                <tr key={z.id} className={isSelected ? "row-selected" : undefined}>
                  <th scope="row">
                    <button
                      type="button"
                      className="table-zone-btn"
                      onClick={() => onSelectZone(z.id)}
                      aria-current={isSelected ? "true" : undefined}
                    >
                      {z.name}
                    </button>
                    <div className="subtext">
                      {z.country} · {z.grid_zone}
                    </div>
                    {z.estimated_zone_warning && (
                      <div className="badge badge-warn">Zone estimée, fiabilité réduite</div>
                    )}
                  </th>
                  <td>{w} %</td>
                  <td>{calc ? formatRange(calc.energyWh, "Wh") : "—"}</td>
                  <td>
                    {calc?.co2G ? (
                      formatRange(calc.co2G, "gCO₂eq")
                    ) : (
                      <ProofBadge
                        proof="non_determinable"
                        title={calc?.co2NonDeterminableReason ?? undefined}
                      />
                    )}
                  </td>
                  <td>
                    {calc ? formatRange(calc.waterTotalMl, "mL") : "—"}
                    {calc && <div className="subtext">base : {calc.waterBasis}</div>}
                  </td>
                  <td>
                    <ProofBadge proof={calc?.proof ?? "non_determinable"} />
                  </td>
                  <td>
                    {z.e3_available ? (
                      <span className="badge badge-ok">Disponible</span>
                    ) : (
                      <span
                        className="badge badge-neutral"
                        title={z.e3_unavailable_reason ?? "Non disponible"}
                      >
                        🔒 Non disponible
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
