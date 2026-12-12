import React, { useEffect, useState } from "react";
import type { LandscapeCategory, ZoneMedia } from "../../core/schemas";

interface Props {
  zoneName: string;
  media: ZoneMedia;
  onClose: () => void;
}

const CATEGORY_META: Record<LandscapeCategory, { label: string; icon: string; color: string }> = {
  froid: { label: "Groupes froid", icon: "❄", color: "#56B4E9" },
  energie: { label: "Énergie / poste", icon: "⚡", color: "#F0E442" },
  foncier: { label: "Emprise foncière", icon: "▣", color: "#E69F00" },
  securite: { label: "Sécurité / accès", icon: "◈", color: "#CC79A7" },
  insertion: { label: "Insertion territoriale", icon: "◉", color: "#009E73" },
};

export const LandscapeModal: React.FC<Props> = ({ zoneName, media, onClose }) => {
  const annotations = media.annotations ?? [];
  const [showOverlay, setShowOverlay] = useState(true);
  const [showTable, setShowTable] = useState(false);
  const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(annotations[0]?.id ?? null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleSelectHotspot = (id: string) => {
    setSelectedId(id);
    setUnlockedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const revealAll = () => {
    setUnlockedIds(annotations.map((a) => a.id));
  };

  const resetAll = () => {
    setUnlockedIds([]);
    setSelectedId(annotations[0]?.id ?? null);
  };

  const selected = annotations.find((a) => a.id === selectedId) ?? null;
  const isSelectedUnlocked = selected ? unlockedIds.includes(selected.id) : false;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="landscape-modal-title"
      onClick={onClose}
    >
      <div className="landscape-modal" onClick={(e) => e.stopPropagation()}>
        <header className="landscape-modal-head">
          <div>
            <h2 id="landscape-modal-title">Analyse paysagère — {zoneName}</h2>
            <p className="subtext">
              {media.view_type === "aerienne" ? "Vue aérienne réelle" : "Photographie réelle au sol"} ·{" "}
              {media.date} ·{" "}
              <a href={media.source_url} target="_blank" rel="noopener noreferrer">
                {media.credit} ({media.license})
              </a>
            </p>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label="Fermer la visionneuse (Échap)"
          >
            ✕
          </button>
        </header>

        {/* Barre d'outils pédagogique */}
        <div className="landscape-toolbar">
          <span className="progress-pill" aria-live="polite">
            Progression : <strong>{unlockedIds.length} / {annotations.length}</strong> repères débloqués
          </span>
          <div className="toolbar-btns">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setShowOverlay((v) => !v)}
              aria-pressed={showOverlay}
            >
              {showOverlay ? "Masquer les repères" : "Afficher les repères"}
            </button>
            <button type="button" className="btn-ghost" onClick={revealAll}>
              Tout révéler
            </button>
            <button type="button" className="btn-ghost" onClick={resetAll}>
              Réinitialiser
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setShowTable((v) => !v)}
              aria-expanded={showTable}
            >
              {showTable ? "Masquer tableau" : "Tableau accessible"}
            </button>
          </div>
        </div>

        <div className="landscape-body">
          {/* Photographie + calque de hotspots interactifs */}
          <div className="landscape-stage">
            {!imgFailed && media.url ? (
              <div className="landscape-img-wrap">
                <img
                  src={media.url}
                  alt={media.caption ?? `Photographie de ${zoneName}`}
                  className="landscape-full-img"
                  onError={() => setImgFailed(true)}
                />
                {showOverlay &&
                  annotations.map((ann, idx) => {
                    const meta = CATEGORY_META[ann.category];
                    const unlocked = unlockedIds.includes(ann.id);
                    const active = selectedId === ann.id;
                    return (
                      <button
                        key={ann.id}
                        type="button"
                        className={[
                          "hotspot-pin",
                          unlocked ? "is-unlocked" : "is-locked",
                          active ? "is-active" : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                        style={{
                          left: `${ann.x_pct}%`,
                          top: `${ann.y_pct}%`,
                          borderColor: meta.color,
                        }}
                        onClick={() => handleSelectHotspot(ann.id)}
                        aria-label={`Repère ${idx + 1} (${meta.label}) : ${
                          unlocked ? ann.label : "cliquer pour débloquer l'explication"
                        }`}
                        aria-pressed={active}
                        title={`${idx + 1}. ${meta.label}`}
                      >
                        <span aria-hidden="true">{meta.icon}</span>
                        <span>{idx + 1}</span>
                      </button>
                    );
                  })}
              </div>
            ) : (
              <div className="photo-fallback">
                Image bloquée par le réseau du poste —{" "}
                <a href={media.source_url} target="_blank" rel="noopener noreferrer">
                  consulter sur Wikimedia Commons
                </a>
                . L'analyse complète reste accessible dans la colonne de droite et le tableau.
              </div>
            )}
            {media.landscape_summary && (
              <p className="hint landscape-summary">{media.landscape_summary}</p>
            )}
          </div>

          {/* Panneau d'exploration interactive des repères */}
          <aside className="landscape-sidebar" aria-label="Repères d'observation">
            <h3>Cliquez un repère sur l'image</h3>
            <ol className="hotspot-list">
              {annotations.map((ann, idx) => {
                const meta = CATEGORY_META[ann.category];
                const unlocked = unlockedIds.includes(ann.id);
                const active = selectedId === ann.id;
                return (
                  <li key={ann.id}>
                    <button
                      type="button"
                      className={active ? "hotspot-list-btn active" : "hotspot-list-btn"}
                      onClick={() => handleSelectHotspot(ann.id)}
                      aria-pressed={active}
                    >
                      <span
                        className="swatch-icon"
                        style={{ borderColor: meta.color }}
                        aria-hidden="true"
                      >
                        {meta.icon} {idx + 1}
                      </span>
                      <span className="hotspot-list-text">
                        <strong>{unlocked ? ann.label : meta.label}</strong>
                        <span className="subtext">
                          {unlocked ? "Explication débloquée" : "Cliquer pour débloquer"}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            {selected && (
              <div className="hotspot-detail-card" aria-live="polite">
                <div className="hotspot-detail-head">
                  <span
                    className="badge badge-info"
                    style={{ borderColor: CATEGORY_META[selected.category].color }}
                  >
                    {CATEGORY_META[selected.category].icon}{" "}
                    {CATEGORY_META[selected.category].label}
                  </span>
                </div>
                <h4>{isSelectedUnlocked ? selected.label : "Piste d'observation"}</h4>
                <p className="clue-box">
                  <strong>À observer :</strong> {selected.clue_prompt}
                </p>
                {isSelectedUnlocked ? (
                  <p className="explanation-box">{selected.explanation}</p>
                ) : (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => handleSelectHotspot(selected.id)}
                  >
                    Débloquer l'explication géographique
                  </button>
                )}
              </div>
            )}
          </aside>
        </div>

        {/* Alternative tabulaire accessible complète */}
        {showTable && (
          <div className="table-scroll">
            <table className="data-table compact-table">
              <caption>Alternative textuelle complète de l'analyse paysagère ({zoneName})</caption>
              <thead>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">Catégorie</th>
                  <th scope="col">Élément repéré</th>
                  <th scope="col">Piste d'observation</th>
                  <th scope="col">Explication géographique</th>
                </tr>
              </thead>
              <tbody>
                {annotations.map((ann, idx) => (
                  <tr key={ann.id}>
                    <td>{idx + 1}</td>
                    <td>
                      {CATEGORY_META[ann.category].icon} {CATEGORY_META[ann.category].label}
                    </td>
                    <th scope="row">{ann.label}</th>
                    <td>{ann.clue_prompt}</td>
                    <td>{ann.explanation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
