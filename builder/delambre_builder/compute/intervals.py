"""Propagation d'incertitude par intervalles [min, central, max] et décomposition de variance."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from delambre_builder.measure import make_measure, make_non_determinable


@dataclass(frozen=True)
class Interval:
    min: float
    central: float
    max: float

    def __post_init__(self) -> None:
        if not (self.min <= self.central <= self.max):
            raise ValueError(f"Intervalle invalide: {self}")


def interval_from_measure(m: dict[str, Any]) -> Interval | None:
    if m["proof"] == "non_determinable" or m["min"] is None:
        return None
    return Interval(float(m["min"]), float(m["central"]), float(m["max"]))


def compute_energy_wh(
    tokens_in: Interval,
    tokens_out: Interval,
    e_in: Interval,
    e_out: Interval,
    modality_wh: Interval,
    pue: Interval,
    context_multiplier: float = 1.0,
) -> Interval:
    """E_requête = (tokens_in * mult * e_in + tokens_out * e_out + terme_modalité) * PUE."""
    if context_multiplier < 1.0:
        raise ValueError("context_multiplier doit être >= 1.0")
    e_min = (tokens_in.min * context_multiplier * e_in.min + tokens_out.min * e_out.min + modality_wh.min) * pue.min
    e_cen = (tokens_in.central * context_multiplier * e_in.central + tokens_out.central * e_out.central + modality_wh.central) * pue.central
    e_max = (tokens_in.max * context_multiplier * e_in.max + tokens_out.max * e_out.max + modality_wh.max) * pue.max
    return Interval(e_min, e_cen, e_max)


def compute_co2_g(energy_wh: Interval, grid_g_per_kwh: Interval | None) -> Interval | None:
    """CO2 (g) = (E_Wh / 1000) * intensité (gCO2eq/kWh)."""
    if grid_g_per_kwh is None:
        return None
    return Interval(
        (energy_wh.min / 1000.0) * grid_g_per_kwh.min,
        (energy_wh.central / 1000.0) * grid_g_per_kwh.central,
        (energy_wh.max / 1000.0) * grid_g_per_kwh.max,
    )


def compute_water_ml(
    energy_wh: Interval,
    pue: Interval,
    wue_site_l_per_kwh: Interval,
    grid_water_l_per_kwh: Interval,
) -> tuple[Interval, Interval, Interval]:
    """
    Eau (mL) = (E_Wh / PUE) * WUE_site + E_Wh * facteur_eau_réseau.
    (1 Wh * 1 L/kWh = 1 mL, car Wh/1000 * L * 1000 = mL).
    Retourne (total_ml, site_ml, grid_ml).
    """
    # Pour préserver la monotonie et éviter les divisions incohérentes, E_it = E / PUE
    # Ici E_it_min = E_min / pue_max, E_it_central = E_central / pue_central, E_it_max = E_max / pue_min
    e_it_min = energy_wh.min / pue.max
    e_it_cen = energy_wh.central / pue.central
    e_it_max = energy_wh.max / pue.min

    site = Interval(
        e_it_min * wue_site_l_per_kwh.min,
        e_it_cen * wue_site_l_per_kwh.central,
        e_it_max * wue_site_l_per_kwh.max,
    )
    grid = Interval(
        energy_wh.min * grid_water_l_per_kwh.min,
        energy_wh.central * grid_water_l_per_kwh.central,
        energy_wh.max * grid_water_l_per_kwh.max,
    )
    total = Interval(
        site.min + grid.min,
        site.central + grid.central,
        site.max + grid.max,
    )
    return total, site, grid


def compute_variance_shares(
    tokens_in: Interval,
    tokens_out: Interval,
    e_in: Interval,
    e_out: Interval,
    modality_wh: Interval,
    pue: Interval,
    grid_g_per_kwh: Interval | None,
    context_multiplier: float = 1.0,
) -> dict[str, float]:
    """Décomposition de variance univariée (contributions relatives normalisées à 1)."""

    def eval_metric(
        t_in: float,
        t_out: float,
        ei: float,
        eo: float,
        mod: float,
        p: float,
        g: float,
    ) -> float:
        e_wh = (t_in * context_multiplier * ei + t_out * eo + mod) * p
        return (e_wh / 1000.0) * g

    g_min = grid_g_per_kwh.min if grid_g_per_kwh else 1.0
    g_cen = grid_g_per_kwh.central if grid_g_per_kwh else 1.0
    g_max = grid_g_per_kwh.max if grid_g_per_kwh else 1.0

    span_model = abs(
        eval_metric(tokens_in.central, tokens_out.central, e_in.max, e_out.max, modality_wh.central, pue.central, g_cen)
        - eval_metric(tokens_in.central, tokens_out.central, e_in.min, e_out.min, modality_wh.central, pue.central, g_cen)
    )
    span_usage = abs(
        eval_metric(tokens_in.max, tokens_out.max, e_in.central, e_out.central, modality_wh.max, pue.central, g_cen)
        - eval_metric(tokens_in.min, tokens_out.min, e_in.central, e_out.central, modality_wh.min, pue.central, g_cen)
    )
    span_pue = abs(
        eval_metric(tokens_in.central, tokens_out.central, e_in.central, e_out.central, modality_wh.central, pue.max, g_cen)
        - eval_metric(tokens_in.central, tokens_out.central, e_in.central, e_out.central, modality_wh.central, pue.min, g_cen)
    )
    span_grid = (
        abs(
            eval_metric(tokens_in.central, tokens_out.central, e_in.central, e_out.central, modality_wh.central, pue.central, g_max)
            - eval_metric(tokens_in.central, tokens_out.central, e_in.central, e_out.central, modality_wh.central, pue.central, g_min)
        )
        if grid_g_per_kwh is not None
        else 0.0
    )

    total = span_model + span_usage + span_pue + span_grid
    if total <= 0:
        return {"model": 0.25, "usage": 0.25, "pue": 0.25, "grid": 0.25}
    return {
        "model": round(span_model / total, 4),
        "usage": round(span_usage / total, 4),
        "pue": round(span_pue / total, 4),
        "grid": round(span_grid / total, 4),
    }


def _dedup_sources(sources: list[dict[str, Any]]) -> list[dict[str, Any]]:
    seen: set[str] = set()
    out: list[dict[str, Any]] = []
    for s in sources:
        if s["id"] not in seen:
            seen.add(s["id"])
            out.append(s)
    return out


def compute_scenario_entry(
    *,
    entry_id: str,
    label: str,
    usage: dict[str, Any],
    model: dict[str, Any],
    zone: dict[str, Any],
    grid_entry: dict[str, Any],
    water_entry: dict[str, Any],
    context_multiplier: float = 1.0,
    notes: str = "",
) -> dict[str, Any]:
    t_in = interval_from_measure(usage["tokens_in"])
    t_out = interval_from_measure(usage["tokens_out"])
    mod_wh = interval_from_measure(usage["modality_energy_wh"])
    e_in = interval_from_measure(model["energy_per_input_token_wh"])
    e_out = interval_from_measure(model["energy_per_output_token_wh"])
    pue = interval_from_measure(zone["pue"])
    grid_i = interval_from_measure(grid_entry["carbon_intensity_g_per_kwh"])
    wue_site = interval_from_measure(water_entry["wue_site_l_per_kwh"])
    grid_water = interval_from_measure(water_entry["grid_water_l_per_kwh"])

    assert t_in and t_out and mod_wh and e_in and e_out and pue and wue_site and grid_water

    energy = compute_energy_wh(t_in, t_out, e_in, e_out, mod_wh, pue, context_multiplier)
    co2 = compute_co2_g(energy, grid_i)
    w_total, w_site, w_grid = compute_water_ml(energy, pue, wue_site, grid_water)
    var_shares = compute_variance_shares(t_in, t_out, e_in, e_out, mod_wh, pue, grid_i, context_multiplier)

    energy_sources = _dedup_sources(
        usage["tokens_in"]["sources"]
        + model["energy_per_output_token_wh"]["sources"]
        + zone["pue"]["sources"]
    )
    water_sources = _dedup_sources(
        energy_sources + water_entry["wue_site_l_per_kwh"]["sources"]
    )

    energy_measure = make_measure(
        min_val=energy.min,
        central_val=energy.central,
        max_val=energy.max,
        unit="Wh",
        proof="modelise",
        method="delambre-interval-v1",
        sources=energy_sources,
        scope=["inference_gpu", "pue_inclus"],
    )

    if co2 is None:
        co2_measure = make_non_determinable(
            unit="gCO2eq",
            method="delambre-interval-v1",
            reason=grid_entry["carbon_intensity_g_per_kwh"]["reason"],
            scope=["location_based", "inference_gpu", "pue_inclus"],
            sources=energy_sources,
        )
    else:
        co2_sources = _dedup_sources(
            energy_sources + grid_entry["carbon_intensity_g_per_kwh"]["sources"]
        )
        co2_measure = make_measure(
            min_val=co2.min,
            central_val=co2.central,
            max_val=co2.max,
            unit="gCO2eq",
            proof="modelise",
            method="delambre-interval-v1",
            sources=co2_sources,
            scope=["location_based", "inference_gpu", "pue_inclus"],
        )

    basis = water_entry["accounting_basis"]
    water_total_m = make_measure(
        min_val=w_total.min,
        central_val=w_total.central,
        max_val=w_total.max,
        unit="mL",
        proof="modelise",
        method="delambre-water-total-v1",
        sources=water_sources,
        scope=["refroidissement_site", "production_electricite", basis],
    )
    water_site_m = make_measure(
        min_val=w_site.min,
        central_val=w_site.central,
        max_val=w_site.max,
        unit="mL",
        proof="modelise",
        method="delambre-water-site-v1",
        sources=water_sources,
        scope=["refroidissement_site", basis],
    )
    water_grid_m = make_measure(
        min_val=w_grid.min,
        central_val=w_grid.central,
        max_val=w_grid.max,
        unit="mL",
        proof="modelise",
        method="delambre-water-grid-v1",
        sources=water_sources,
        scope=["production_electricite", basis],
    )

    entry: dict[str, Any] = {
        "id": entry_id,
        "label": label,
        "usage_id": usage["id"],
        "model_id": model["id"],
        "zone_id": zone["id"],
        "context_multiplier": context_multiplier,
        "energy_wh": energy_measure,
        "co2_g": co2_measure,
        "water_ml": water_total_m,
        "water_site_ml": water_site_m,
        "water_grid_ml": water_grid_m,
        "variance_shares": var_shares,
    }
    if notes:
        entry["notes"] = notes
    return entry


def build_cn_scenarios(
    usages_data: dict[str, Any],
    models_data: dict[str, Any],
    zones_data: dict[str, Any],
    grid_data: dict[str, Any],
    water_data: dict[str, Any],
) -> dict[str, Any]:
    """Construit les scénarios A, B, C du chantier modèles chinois (section 7.6)."""
    usages = {u["id"]: u for u in usages_data["usages"]}
    models = {m["id"]: m for m in models_data["models"]}
    zones = {z["id"]: z for z in zones_data["zones"]}
    grids = grid_data["grids"]
    waters = water_data["zones"]

    specs = [
        (
            "cn-a-deepseek-r1-chine",
            "Scénario A1 — DeepSeek-R1 / V4 (raisonnement MoE, zone Chine estimée)",
            "requete_type",
            "deepseek_r1_v4",
            "chine_nord",
            "Zone estimée, fiabilité réduite : moyenne nationale Ember Chine (preuve modelise).",
        ),
        (
            "cn-a-deepseek-v3-chine",
            "Scénario A2 — DeepSeek-V3 / V4 (généraliste MoE, zone Chine estimée)",
            "requete_type",
            "deepseek_v3_v4",
            "chine_nord",
            "Isole le surcoût de la chaîne de pensée face à DeepSeek-R1/V4 sur la même zone.",
        ),
        (
            "cn-a-kimi-k2-chine",
            "Scénario A3 — Kimi K2 (Moonshot AI, MoE 1T / 32B actifs)",
            "requete_type",
            "kimi_k2",
            "chine_nord",
            "Modèle frontière agentique 1T MoE (32B actifs par token).",
        ),
        (
            "cn-a-glm5-chine",
            "Scénario A4 — GLM-5 (Zhipu AI, MoE 744B / 42B actifs, MIT)",
            "requete_type",
            "glm5_zhipu",
            "chine_nord",
            "Modèle ouvert MIT entraîné sur accélérateurs Huawei Ascend.",
        ),
        (
            "cn-b-qwen3-30b-singapour",
            "Scénario B1 — Qwen 3 30B-A3B MoE sur Alibaba Cloud Singapour",
            "requete_type",
            "qwen3_30b_ali",
            "singapour",
            "Même modèle (Qwen 3 30B-A3B), région Singapour déclarée.",
        ),
        (
            "cn-b-qwen3-30b-virginie",
            "Scénario B2 — Qwen 3 30B-A3B MoE sur Alibaba Cloud Virginie (Ashburn)",
            "requete_type",
            "qwen3_30b_ali",
            "ashburn",
            "Même modèle (Qwen 3 30B-A3B), région États-Unis Est déclarée : isole l'effet de réseau.",
        ),
        (
            "cn-b-qwen3-30b-pekin",
            "Scénario B3 — Qwen 3 30B-A3B MoE sur Alibaba Cloud Pékin",
            "requete_type",
            "qwen3_30b_ali",
            "chine_nord",
            "Même modèle (Qwen 3 30B-A3B), région Pékin déclarée : moyenne nationale Ember Chine.",
        ),
        (
            "cn-b-qwen3-235b-singapour",
            "Scénario B4 — Qwen 3 235B-A22B MoE (flagship) sur Alibaba Cloud Singapour",
            "requete_type",
            "qwen3_235b_ali",
            "singapour",
            "Compare l'effet de taille active (3B vs 22B actifs) sur la même région déclarée.",
        ),
        (
            "cn-c-open-marseille",
            "Scénario C — Poids ouverts chinois (Qwen 3 / Kimi K2) hébergés en France (Marseille)",
            "requete_type",
            "qwen3_30b_ali",
            "marseille",
            "Le fournisseur d'accueil (ici France) détermine le lieu et le mix électrique, pas le concepteur du modèle.",
        ),
    ]

    entries = []
    for eid, label, uid, mid, zid, notes in specs:
        z = zones[zid]
        entries.append(
            compute_scenario_entry(
                entry_id=eid,
                label=label,
                usage=usages[uid],
                model=models[mid],
                zone=z,
                grid_entry=grids[z["grid_zone"]],
                water_entry=waters[zid],
                notes=notes,
            )
        )

    return {
        "version": "0.1.0",
        "id": "cn-scenarios",
        "title": "Chantier modèles chinois — Scénarios A, B et C",
        "description": (
            "Comparaison de la chaîne modèle → zone → énergie → carbone → eau sur des modèles chinois "
            "(API DeepSeek, Qwen multi-régions Alibaba Cloud, poids ouverts hébergés ailleurs)."
        ),
        "entries": entries,
    }
