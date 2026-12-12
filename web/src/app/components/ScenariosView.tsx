import React from "react";
import { formatRange, intervalFromMeasure, PROOF_LABELS } from "../../core/calc";
import type { ScenariosFile } from "../../core/schemas";

interface Props {
  scenarios: ScenariosFile;
  onInspectZone: (zoneId: string) => void;
}

export const ScenariosView: React.FC<Props> = ({ scenarios, onInspectZone }) => {
  return (
    <section className="scenarios-view" aria-label={scenarios.title}>
      <h2>{scenarios.title}</h2>
      <p className="hint">{scenarios.description}</p>

      <div className="callout callout-info">
        <strong>Intérêt pédagogique du scénario B :</strong> un même modèle (Qwen 2.5 7B) exécuté
        sur différentes régions déclarées d'Alibaba Cloud permet d'isoler l'effet de la zone
        électrique indépendamment du choix de modèle. Aucun jugement politique : le dispositif
        décrit uniquement des conditions d'hébergement déclarées.
      </div>

      <div className="table-scroll">
        <table className="data-table">
          <caption>Comparaison précalculée des scénarios A, B et C (requête texte type)</caption>
          <thead>
            <tr>
              <th scope="col">Scénario</th>
              <th scope="col">Zone</th>
              <th scope="col">Énergie (Wh)</th>
              <th scope="col">CO₂ location-based</th>
              <th scope="col">Eau totale (mL)</th>
              <th scope="col">Remarques méthodologiques</th>
            </tr>
          </thead>
          <tbody>
            {scenarios.entries.map((entry) => {
              const e = intervalFromMeasure(entry.energy_wh);
              const c = intervalFromMeasure(entry.co2_g);
              const w = intervalFromMeasure(entry.water_ml);
              return (
                <tr key={entry.id}>
                  <th scope="row">{entry.label}</th>
                  <td>
                    <button
                      type="button"
                      className="table-zone-btn"
                      onClick={() => onInspectZone(entry.zone_id)}
                    >
                      {entry.zone_id}
                    </button>
                  </td>
                  <td>{formatRange(e, "Wh")}</td>
                  <td>
                    {c ? (
                      formatRange(c, "gCO₂eq")
                    ) : (
                      <span className="badge badge-nd" title={entry.co2_g.reason ?? ""}>
                        {PROOF_LABELS[entry.co2_g.proof]}
                      </span>
                    )}
                  </td>
                  <td>{formatRange(w, "mL")}</td>
                  <td>{entry.notes ?? "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
