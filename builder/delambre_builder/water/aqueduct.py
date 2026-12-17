"""WUE sur site, facteur d'eau du réseau électrique et stress hydrique Aqueduct 4.0."""

from __future__ import annotations

from typing import Any

from delambre_builder.measure import make_measure
from delambre_builder.sources.registry import SourceRegistry

# (wue_min, wue_central, wue_max, grid_water_min, grid_water_central, grid_water_max, basis)
WATER_FACTORS: dict[str, tuple[float, float, float, float, float, float, str]] = {
    "ashburn": (0.25, 0.55, 1.20, 1.40, 2.30, 3.60, "consommation"),
    "dallas": (0.40, 0.85, 1.80, 1.20, 2.10, 3.40, "consommation"),
    "dublin": (0.05, 0.20, 0.50, 0.60, 1.10, 1.90, "consommation"),
    "londres": (0.10, 0.30, 0.65, 0.70, 1.30, 2.20, "consommation"),
    "marseille": (0.15, 0.38, 0.85, 1.60, 2.60, 4.10, "mixte"),
    "gironde": (0.15, 0.35, 0.80, 1.60, 2.60, 4.10, "mixte"),
    "mumbai": (0.55, 1.15, 2.20, 1.80, 3.10, 4.80, "consommation"),
    "singapour": (0.35, 0.70, 1.40, 0.80, 1.50, 2.50, "consommation"),
    "sydney": (0.25, 0.55, 1.15, 1.50, 2.50, 3.90, "consommation"),
    "chine_nord": (0.40, 0.90, 1.90, 1.60, 2.80, 4.50, "consommation"),
}

# (aqueduct_category, score_min, score_central, score_max, basin_notes)
WATER_STRESS: dict[str, tuple[str, float, float, float, str]] = {
    "ashburn": (
        "Faible à moyen",
        1.0,
        1.4,
        1.9,
        "Bassin du Potomac : pression modérée à l'échelle du bassin, forte concentration locale de centres de données dans le comté de Loudoun.",
    ),
    "dallas": (
        "Moyen à élevé",
        2.3,
        2.9,
        3.5,
        "Bassin de la Trinity River : variabilité saisonnière marquée et épisodes de sécheresse fréquents au Texas.",
    ),
    "dublin": (
        "Faible",
        0.4,
        0.7,
        1.1,
        "Bassin de la Liffey : ressource hydrique abondante ; la contrainte principale documentée est le réseau électrique.",
    ),
    "londres": (
        "Élevé",
        2.8,
        3.4,
        3.9,
        "Bassin de la Tamise (Slough) : zone classée en stress hydrique élevé dans le sud-est de l'Angleterre.",
    ),
    "marseille": (
        "Moyen à élevé",
        2.1,
        2.7,
        3.3,
        "Façade méditerranéenne et bassin Rhône-Méditerranée : tensions estivales ; certains sites recourent au refroidissement maritime (boucle eau de mer).",
    ),
    "gironde": (
        "Moyen à élevé",
        2.0,
        2.6,
        3.2,
        "Bassin Adour-Garonne (Gauriaguet) : nappes profondes en déficit chronique et débats documentés sur les usages de l'eau.",
    ),
    "mumbai": (
        "Extrêmement élevé",
        3.8,
        4.3,
        4.8,
        "Bassin côtier du Maharashtra : forte saisonnalité de la mousson et tension urbaine élevée hors mousson.",
    ),
    "singapour": (
        "Élevé (dépendance structurelle)",
        3.0,
        3.6,
        4.2,
        "Cité-État à surface réduite, approvisionnement diversifié (NEWater, dessalement, importations) sous gestion publique stricte.",
    ),
    "sydney": (
        "Moyen à élevé",
        2.2,
        2.8,
        3.4,
        "Bassin de Hawkesbury-Nepean : alternance pluriannuelle sécheresses / pluies intenses.",
    ),
    "chine_nord": (
        "Extrêmement élevé",
        4.0,
        4.5,
        4.9,
        "Corridor Pékin–Huailai–Zhangjiakou (bassin du Haihe) : région semi-aride en stress hydrique structurellement extrême dans Aqueduct 4.0, avec tensions documentées sur les nappes phréatiques locales.",
    ),
}


def build_water(registry: SourceRegistry) -> dict[str, Any]:
    wue_src = [registry.ref("src:wue-literature-2025")]
    zones_out: dict[str, Any] = {}
    for zone_id, (w_min, w_c, w_max, g_min, g_c, g_max, basis) in WATER_FACTORS.items():
        zones_out[zone_id] = {
            "zone_id": zone_id,
            "accounting_basis": basis,
            "wue_site_l_per_kwh": make_measure(
                min_val=w_min,
                central_val=w_c,
                max_val=w_max,
                unit="L/kWh",
                proof="modelise",
                method="wue-site-literature-v1",
                sources=wue_src,
                scope=["refroidissement_site", basis],
                notes="Dépend fortement de la technologie de refroidissement (évaporatif vs boucle fermée).",
            ),
            "grid_water_l_per_kwh": make_measure(
                min_val=g_min,
                central_val=g_c,
                max_val=g_max,
                unit="L/kWh",
                proof="modelise",
                method="ewif-grid-v1",
                sources=wue_src,
                scope=["production_electricite", basis],
                notes="Eau associée à la production électrique du réseau (centrales thermiques, nucléaires, évaporation).",
            ),
        }
    return {
        "version": "0.1.0",
        "display_policy": "single_total_range",
        "zones": zones_out,
    }
