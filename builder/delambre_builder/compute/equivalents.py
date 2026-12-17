"""Repères sourcés (usages numériques et repères matériels du quotidien) en fourchettes."""

from __future__ import annotations

from typing import Any

from delambre_builder.measure import make_measure
from delambre_builder.sources.registry import SourceRegistry


def build_equivalents(registry: SourceRegistry) -> dict[str, Any]:
    ademe = [registry.ref("src:ademe-base-empreinte")]
    wue = [registry.ref("src:wue-literature-2025")]

    def ref_m(
        lo: float,
        mid: float,
        hi: float,
        unit: str,
        sources: list[dict[str, Any]],
        scope: list[str],
        notes: str = "",
    ) -> dict[str, Any]:
        return make_measure(
            min_val=lo,
            central_val=mid,
            max_val=hi,
            unit=unit,
            proof="rapporte",
            method="repere-ordre-grandeur-v1",
            sources=sources,
            scope=scope,
            notes=notes,
        )

    return {
        "version": "0.1.0",
        "digital_water_notice": (
            "Aucun usage numérique courant (e-mail, streaming, visioconférence) ne dispose "
            "aujourd'hui d'un facteur d'eau sourcé sur un périmètre strictement comparable "
            "(refroidissement site + production électrique). Seuls des repères matériels "
            "quotidiens sont donc proposés pour l'eau."
        ),
        "items": [
            # --- Famille 2 : Usages numériques ---
            {
                "id": "num-web-search",
                "category": "numerique",
                "metric": "energy_wh",
                "label": "Recherche web classique",
                "unit_label": "recherche(s) web",
                "reference_value": ref_m(
                    0.20,
                    0.30,
                    0.40,
                    "Wh",
                    ademe,
                    ["usage_serveur_reseau"],
                    "Ordre de grandeur classique d'une requête moteur de recherche sans IA générative.",
                ),
                "scope_warning": None,
                "notes": "Périmètre proche (calcul serveur distant).",
            },
            {
                "id": "num-phone-charge",
                "category": "numerique",
                "metric": "energy_wh",
                "label": "Recharge complète de smartphone",
                "unit_label": "recharge(s) smartphone",
                "reference_value": ref_m(
                    10.0,
                    12.5,
                    15.0,
                    "Wh",
                    ademe,
                    ["energie_finale_usage"],
                    "Batterie typique 3 000–4 500 mAh avec pertes du chargeur.",
                ),
                "scope_warning": None,
                "notes": "Comparaison directe en énergie électrique consommée (Wh).",
            },
            {
                "id": "num-streaming-10m",
                "category": "numerique",
                "metric": "energy_wh",
                "label": "10 min de streaming vidéo HD",
                "unit_label": "tranche(s) de 10 min de streaming HD",
                "reference_value": ref_m(
                    20.0,
                    30.0,
                    40.0,
                    "Wh",
                    ademe,
                    ["usage_serveur_reseau_terminal"],
                ),
                "scope_warning": "Inclut le réseau et le terminal côté ADEME, alors que Delambre n'estime que l'inférence distante.",
                "notes": "Utile pour situer l'ordre de grandeur face aux usages vidéo quotidiens.",
            },
            {
                "id": "num-email-pj",
                "category": "numerique",
                "metric": "co2_g",
                "label": "E-mail avec pièce jointe (1 Mo)",
                "unit_label": "e-mail(s) avec pièce jointe",
                "reference_value": ref_m(
                    10.0,
                    16.0,
                    25.0,
                    "gCO2eq",
                    ademe,
                    ["acv_complet_terminal_inclus"],
                ),
                "scope_warning": "Attention : le facteur ADEME inclut la fabrication des terminaux (ACV), hors périmètre de Delambre.",
                "notes": "Permet de discuter en classe la différence entre périmètre d'usage et ACV complet.",
            },
            {
                "id": "num-streaming-co2-10m",
                "category": "numerique",
                "metric": "co2_g",
                "label": "10 min de streaming vidéo HD (France)",
                "unit_label": "tranche(s) de 10 min de streaming",
                "reference_value": ref_m(
                    5.0,
                    8.0,
                    12.0,
                    "gCO2eq",
                    ademe,
                    ["acv_complet_terminal_inclus"],
                ),
                "scope_warning": "Inclut la fabrication des équipements et le réseau (ACV ADEME), hors périmètre Delambre.",
                "notes": "Ordre de grandeur en France métropolitaine.",
            },
            # --- Famille 3 : Repères matériels du quotidien ---
            {
                "id": "quot-led-min",
                "category": "quotidien",
                "metric": "energy_wh",
                "label": "Ampoule LED 10 W allumée",
                "unit_label": "minute(s) d'ampoule LED 10 W",
                "reference_value": ref_m(
                    0.15,
                    0.167,
                    0.18,
                    "Wh",
                    ademe,
                    ["energie_finale_usage"],
                    "10 W pendant 1 minute = 0,167 Wh.",
                ),
                "scope_warning": None,
                "notes": "Équivalence physique exacte en énergie électrique.",
            },
            {
                "id": "quot-kettle-cup",
                "category": "quotidien",
                "metric": "energy_wh",
                "label": "Tasse d'eau chauffée à la bouilloire (250 mL)",
                "unit_label": "tasse(s) chauffée(s) à la bouilloire",
                "reference_value": ref_m(
                    25.0,
                    30.0,
                    35.0,
                    "Wh",
                    ademe,
                    ["energie_finale_usage"],
                ),
                "scope_warning": None,
                "notes": "Échauffement de 250 mL d'eau de 15 °C à 100 °C avec rendement bouilloire.",
            },
            {
                "id": "quot-car-meter",
                "category": "quotidien",
                "metric": "co2_g",
                "label": "Distance en voiture thermique",
                "unit_label": "mètre(s) en voiture thermique",
                "reference_value": ref_m(
                    0.18,
                    0.20,
                    0.22,
                    "gCO2eq",
                    ademe,
                    ["emission_usage_et_amont_carburant"],
                    "Base Empreinte ADEME : ~180 à 220 gCO₂eq/km (soit 0,18–0,22 g par mètre).",
                ),
                "scope_warning": "Inclut combustion + amont carburant (hors fabrication du véhicule).",
                "notes": "Rend concrète la différence entre une requête isolée (quelques mètres) et un usage intensif.",
            },
            {
                "id": "quot-tgv-km",
                "category": "quotidien",
                "metric": "co2_g",
                "label": "Trajet en TGV (France)",
                "unit_label": "km en TGV",
                "reference_value": ref_m(
                    2.0,
                    2.7,
                    3.5,
                    "gCO2eq",
                    ademe,
                    ["emission_traction_electrique_fr"],
                    "Base Empreinte ADEME : ~2 à 3,5 gCO₂eq par voyageur·km en France.",
                ),
                "scope_warning": None,
                "notes": "Illustre le poids d'un mix électrique décarboné.",
            },
            {
                "id": "quot-water-spoon",
                "category": "quotidien",
                "metric": "water_ml",
                "label": "Cuillère à café d'eau (5 mL)",
                "unit_label": "cuillère(s) à café",
                "reference_value": ref_m(
                    4.5,
                    5.0,
                    5.5,
                    "mL",
                    wue,
                    ["volume_physique_reference"],
                ),
                "scope_warning": "Rappel : distinguer l'eau consommée (évaporée) de l'eau prélevée puis restituée.",
                "notes": "Repère adapté aux requêtes courtes et moyennes.",
            },
            {
                "id": "quot-water-glass",
                "category": "quotidien",
                "metric": "water_ml",
                "label": "Verre d'eau (200 mL)",
                "unit_label": "verre(s) d'eau (200 mL)",
                "reference_value": ref_m(
                    180.0,
                    200.0,
                    220.0,
                    "mL",
                    wue,
                    ["volume_physique_reference"],
                ),
                "scope_warning": "Rappel : distinguer l'eau consommée (évaporée) de l'eau prélevée puis restituée.",
                "notes": "Repère adapté aux sessions longues, raisonnement profond ou vibe coding.",
            },
        ],
    }
