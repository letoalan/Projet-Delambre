"""Définition des 10 zones de la v1, intensités carbone location-based, règles de preuve et dossiers E0–E3."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from delambre_builder.measure import make_measure
from delambre_builder.sources.registry import SourceRegistry


def _load_nominatim_coords() -> dict[str, list[float]]:
    cache = Path(__file__).resolve().parents[3] / "data-raw" / "zones_geocoded_nominatim.json"
    if not cache.exists():
        return {}
    data = json.loads(cache.read_text(encoding="utf-8"))
    return {zid: [entry["lon"], entry["lat"]] for zid, entry in data.get("zones", {}).items()}


def build_zones(registry: SourceRegistry) -> dict[str, Any]:
    wue_src = [registry.ref("src:wue-literature-2025")]
    nom_coords = _load_nominatim_coords()

    def coords(zone_id: str, fallback: list[float]) -> list[float]:
        return nom_coords.get(zone_id, fallback)

    def pue(lo: float, mid: float, hi: float, proof: str = "modelise") -> dict[str, Any]:
        return make_measure(
            min_val=lo,
            central_val=mid,
            max_val=hi,
            unit="ratio",
            proof=proof,
            method="pue-region-v1",
            sources=wue_src,
            scope=["pue_inclus", "infrastructure_centre_donnees"],
        )

    return {
        "version": "0.1.0",
        "zones": [
            {
                "id": "ashburn",
                "name": "Ashburn / N. Virginia",
                "country": "États-Unis",
                "continent": "Ameriques",
                "hemisphere": "Nord",
                "coordinates": coords("ashburn", [-77.4875, 39.0438]),
                "grid_zone": "US-PJM-VA",
                "cloud_regions": ["us-east-1", "eastus", "us-east4"],
                "role": "Premier marché mondial, référence États-Unis, région cloud la plus déclarée",
                "pue": pue(1.12, 1.22, 1.38),
                "e0_e2_confidence": "fort",
                "e3_available": True,
                "e3_unavailable_reason": None,
                "estimated_zone_warning": False,
                "warning_banner": None,
            },
            {
                "id": "dallas",
                "name": "Dallas–Fort Worth (ERCOT)",
                "country": "États-Unis",
                "continent": "Ameriques",
                "hemisphere": "Nord",
                "coordinates": coords("dallas", [-96.797, 32.7767]),
                "grid_zone": "US-TEX-ERCO",
                "cloud_regions": ["us-south", "southcentralus", "us-south1"],
                "role": "Réseau en forte tension, rapports publics d'ERCOT",
                "pue": pue(1.18, 1.30, 1.48),
                "e0_e2_confidence": "fort",
                "e3_available": False,
                "e3_unavailable_reason": "Permis locaux fragmentés entre municipalités du Metroplex et absence de portail environnemental unifié vérifié en v1.",
                "estimated_zone_warning": False,
                "warning_banner": None,
            },
            {
                "id": "dublin",
                "name": "Dublin / Naas",
                "country": "Irlande",
                "continent": "Europe",
                "hemisphere": "Nord",
                "coordinates": coords("dublin", [-6.2603, 53.3498]),
                "grid_zone": "IE",
                "cloud_regions": ["eu-west-1", "northeurope"],
                "role": "Cas européen de saturation du réseau électrique",
                "pue": pue(1.10, 1.18, 1.32),
                "e0_e2_confidence": "fort",
                "e3_available": True,
                "e3_unavailable_reason": None,
                "estimated_zone_warning": False,
                "warning_banner": None,
            },
            {
                "id": "londres",
                "name": "Londres (Slough)",
                "country": "Royaume-Uni",
                "continent": "Europe",
                "hemisphere": "Nord",
                "coordinates": coords("londres", [-0.595, 51.5105]),
                "grid_zone": "GB",
                "cloud_regions": ["eu-west-2", "uksouth", "europe-west2"],
                "role": "Contrainte réseau et données d'urbanisme ouvertes",
                "pue": pue(1.12, 1.22, 1.36),
                "e0_e2_confidence": "fort",
                "e3_available": True,
                "e3_unavailable_reason": None,
                "estimated_zone_warning": False,
                "warning_banner": None,
            },
            {
                "id": "marseille",
                "name": "Marseille",
                "country": "France",
                "continent": "Europe",
                "hemisphere": "Nord",
                "coordinates": coords("marseille", [5.3698, 43.2965]),
                "grid_zone": "FR",
                "cloud_regions": ["fr-mrs", "europe-west9-alt"],
                "role": "Hub méditerranéen de câbles sous-marins, régime français documenté",
                "pue": pue(1.15, 1.25, 1.40),
                "e0_e2_confidence": "fort",
                "e3_available": True,
                "e3_unavailable_reason": None,
                "estimated_zone_warning": False,
                "warning_banner": None,
            },
            {
                "id": "gironde",
                "name": "Gironde (Gauriaguet)",
                "country": "France",
                "continent": "Europe",
                "hemisphere": "Nord",
                "coordinates": coords("gironde", [-0.417, 45.044]),
                "grid_zone": "FR",
                "cloud_regions": ["fr-bod-projet"],
                "role": "Projet de grande taille, conflit d'usage de l'eau documenté localement",
                "pue": pue(1.14, 1.24, 1.38),
                "e0_e2_confidence": "fort",
                "e3_available": True,
                "e3_unavailable_reason": None,
                "estimated_zone_warning": False,
                "warning_banner": None,
            },
            {
                "id": "mumbai",
                "name": "Mumbai / Navi Mumbai",
                "country": "Inde",
                "continent": "Asie",
                "hemisphere": "Nord",
                "coordinates": coords("mumbai", [73.0297, 19.033]),
                "grid_zone": "IN-WE",
                "cloud_regions": ["ap-south-1", "centralindia", "asia-south1"],
                "role": "Hub indien, autorisations environnementales publiques",
                "pue": pue(1.28, 1.42, 1.62),
                "e0_e2_confidence": "moyen_a_fort",
                "e3_available": True,
                "e3_unavailable_reason": None,
                "estimated_zone_warning": False,
                "warning_banner": None,
            },
            {
                "id": "singapour",
                "name": "Singapour",
                "country": "Singapour",
                "continent": "Asie",
                "hemisphere": "Nord",
                "coordinates": coords("singapour", [103.8198, 1.3521]),
                "grid_zone": "SG",
                "cloud_regions": ["ap-southeast-1", "southeastasia", "ap-southeast-1-ali"],
                "role": "Capacité allouée par l'État ; région internationale de plusieurs API",
                "pue": pue(1.22, 1.32, 1.48),
                "e0_e2_confidence": "fort",
                "e3_available": False,
                "e3_unavailable_reason": "Allocation foncière et énergétique centralisée par l'État (IMDA/EDB) sans dossiers d'enquêtes publiques site par site ouverts.",
                "estimated_zone_warning": False,
                "warning_banner": None,
            },
            {
                "id": "sydney",
                "name": "Sydney",
                "country": "Australie",
                "continent": "Oceanie",
                "hemisphere": "Sud",
                "coordinates": coords("sydney", [151.2093, -33.8688]),
                "grid_zone": "AU-NSW",
                "cloud_regions": ["ap-southeast-2", "australiaeast", "australia-southeast1"],
                "role": "Portail d'État complet (NSW Planning) — seule zone de l'hémisphère sud en v1",
                "pue": pue(1.16, 1.26, 1.42),
                "e0_e2_confidence": "fort",
                "e3_available": True,
                "e3_unavailable_reason": None,
                "estimated_zone_warning": False,
                "warning_banner": None,
            },
            {
                "id": "chine_nord",
                "name": "Chine (Pékin / Zhangjiakou)",
                "country": "Chine",
                "continent": "Asie",
                "hemisphere": "Nord",
                "coordinates": coords("chine_nord", [115.20, 40.60]),
                "grid_zone": "CN-NC",
                "cloud_regions": ["cn-beijing", "cn-zhangjiakou"],
                "role": "Corridor Pékin–Huailai–Zhangjiakou (scénarios A, B, C) — zone estimée à risque assumé",
                "pue": pue(1.15, 1.28, 1.45, proof="modelise"),
                "e0_e2_confidence": "estime",
                "e3_available": False,
                "e3_unavailable_reason": "Absence de registres d'enquêtes publiques site par site accessibles et vérifiables en source ouverte.",
                "estimated_zone_warning": True,
                "warning_banner": "Zone estimée, fiabilité réduite — preuve plafonnée à modelise/declare.",
            },
        ],
    }


def build_grid(registry: SourceRegistry) -> dict[str, Any]:
    ember = [registry.ref("src:ember-grid-2025")]

    def grid_m(lo: float, mid: float, hi: float, notes: str = "") -> dict[str, Any]:
        return make_measure(
            min_val=lo,
            central_val=mid,
            max_val=hi,
            unit="gCO2eq/kWh",
            proof="rapporte",
            method="ember-annual-location-based-v1",
            sources=ember,
            scope=["location_based", "moyenne_annuelle_reseau"],
            notes=notes,
        )

    return {
        "version": "0.1.0",
        "accounting_method": "location-based",
        "grids": {
            "US-PJM-VA": {
                "grid_zone": "US-PJM-VA",
                "label": "Réseau PJM — Virginie du Nord",
                "carbon_intensity_g_per_kwh": grid_m(280, 345, 420),
                "mix_summary": "Gaz naturel majoritaire, nucléaire important, part croissante de solaire et charbon résiduel.",
                "reference_year": 2024,
            },
            "US-TEX-ERCO": {
                "grid_zone": "US-TEX-ERCO",
                "label": "Réseau ERCOT — Texas",
                "carbon_intensity_g_per_kwh": grid_m(300, 370, 450),
                "mix_summary": "Gaz naturel, forte part éolienne et solaire, charbon en recul mais réseau isolé en forte tension.",
                "reference_year": 2024,
            },
            "IE": {
                "grid_zone": "IE",
                "label": "Réseau EirGrid — Irlande",
                "carbon_intensity_g_per_kwh": grid_m(210, 275, 340),
                "mix_summary": "Éolien important (~35–40 %) complété par du gaz naturel ; forte part des centres de données dans la demande nationale.",
                "reference_year": 2024,
            },
            "GB": {
                "grid_zone": "GB",
                "label": "Réseau National Grid ESO — Grande-Bretagne",
                "carbon_intensity_g_per_kwh": grid_m(110, 155, 215),
                "mix_summary": "Éolien offshore/onshore, gaz naturel, nucléaire et interconnexions européennes ; sortie du charbon.",
                "reference_year": 2024,
            },
            "FR": {
                "grid_zone": "FR",
                "label": "Réseau RTE — France métropolitaine",
                "carbon_intensity_g_per_kwh": grid_m(32, 52, 85),
                "mix_summary": "Nucléaire majoritaire, hydraulique, éolien et solaire ; intensité carbone parmi les plus basses d'Europe.",
                "reference_year": 2024,
            },
            "IN-WE": {
                "grid_zone": "IN-WE",
                "label": "Réseau Western Grid — Inde (Maharashtra)",
                "carbon_intensity_g_per_kwh": grid_m(580, 680, 790),
                "mix_summary": "Charbon largement majoritaire avec développement rapide du solaire et de l'éolien.",
                "reference_year": 2024,
            },
            "SG": {
                "grid_zone": "SG",
                "label": "Réseau EMA — Singapour",
                "carbon_intensity_g_per_kwh": grid_m(360, 408, 455),
                "mix_summary": "Gaz naturel très majoritaire (> 90 %), complément solaire local et importations régionales émergentes.",
                "reference_year": 2024,
            },
            "AU-NSW": {
                "grid_zone": "AU-NSW",
                "label": "Réseau NEM — Nouvelle-Galles du Sud (Sydney)",
                "carbon_intensity_g_per_kwh": grid_m(470, 560, 660),
                "mix_summary": "Charbon encore prépondérant en transition vers le solaire distribué et l'éolien.",
                "reference_year": 2024,
            },
            "CN-NC": {
                "grid_zone": "CN-NC",
                "label": "Réseau Chine du Nord (Pékin / Zhangjiakou – Hebei)",
                "carbon_intensity_g_per_kwh": make_measure(
                    min_val=420,
                    central_val=540,
                    max_val=680,
                    unit="gCO2eq/kWh",
                    proof="modelise",
                    method="ember-north-china-corridor-proxy-v1",
                    sources=ember,
                    scope=["location_based", "corridor_pekin_zhangjiakou"],
                    notes=(
                        "Fourchette location-based Chine du Nord / Zhangjiakou (base Ember CC-BY-4.0) : "
                        "malgré d'importants parcs éoliens et solaires locaux (~30 % d'électricité verte "
                        "rapportée sur le pôle de Zhangjiakou), le socle du réseau Chine du Nord–Hebei "
                        "reste majoritairement charbonné. Preuve plafonnée à modelise."
                    ),
                ),
                "mix_summary": "Contraste entre les parcs éoliens/solaires de Zhangjiakou (~30 % d'électricité verte effective) et le socle charbon majoritaire du réseau Chine du Nord–Hebei.",
                "reference_year": 2024,
            },
        },
    }


def build_evidence_rules() -> dict[str, Any]:
    return {
        "version": "0.1.0",
        "calibration_status": "non_calibree",
        "proof_levels": [
            {
                "id": "mesure",
                "label": "Mesuré",
                "rank": 5,
                "description": "Mesure directe instrumentée et publiée avec protocole vérifiable.",
            },
            {
                "id": "declare",
                "label": "Déclaré",
                "rank": 4,
                "description": "Information déclarée officiellement par le fournisseur ou l'opérateur.",
            },
            {
                "id": "rapporte",
                "label": "Rapporté",
                "rank": 3,
                "description": "Donnée statistique rapportée par un organisme tiers reconnu (ex. Ember, RTE, ERCOT).",
            },
            {
                "id": "modelise",
                "label": "Modélisé",
                "rank": 2,
                "description": "Estimation issue d'une formule ou d'un modèle sourcé avec fourchette explicite.",
            },
            {
                "id": "contexte",
                "label": "Contexte",
                "rank": 1,
                "description": "Indicateur territorial (climat, stress hydrique) — ne mesure pas un effet individuel.",
            },
            {
                "id": "non_determinable",
                "label": "Non déterminable",
                "rank": 0,
                "description": "Donnée absente, non vérifiée ou périmètre non résolu ; aucune valeur de repli silencieuse.",
            },
        ],
        "localization_signals": [
            {
                "id": "regional_endpoint",
                "label": "Région déclarée par le fournisseur (endpoint régional)",
                "weight": 0.70,
                "role": "positif",
                "notes": "Indice principal lorsqu'une clé ou un endpoint régional explicite est documenté.",
            },
            {
                "id": "global_endpoint",
                "label": "Endpoint global / inference_geo=global",
                "weight": 0.05,
                "role": "neutre_indetermine",
                "notes": "Poids quasi nul : conduit au statut non_determinable sans indice complémentaire.",
            },
            {
                "id": "ip_asn_cfray",
                "label": "Recoupement plages IP cloud, ASN, en-tête Cf-Ray",
                "weight": 0.25,
                "role": "positif",
                "notes": "Signale le point d'entrée réseau uniquement, pas nécessairement le GPU d'inférence.",
            },
            {
                "id": "network_latency",
                "label": "Latence réseau (handshake)",
                "weight": 0.0,
                "role": "exclusion",
                "notes": "Sert uniquement à exclure des zones physiquement impossibles, jamais à localiser positivement.",
            },
        ],
        "excluded_scope": [
            "Fabrication du matériel (ACV amont des serveurs et GPU)",
            "Entraînement initial et fine-tuning des modèles",
            "Transport réseau (câbles, routeurs, cœur de réseau)",
            "Terminal de l'utilisateur (ordinateur, tablette, écran)",
            "Comptabilité carbone market-based (garanties d'origine / PPA)",
        ],
    }


def build_docs_by_zone(zones_data: dict[str, Any]) -> dict[str, dict[str, dict[str, Any]]]:
    """Construit les dossiers E0–E3 pour chaque zone (liens sortants datés uniquement)."""
    scale_meta = {
        "E0": ("Où se concentre le calcul ?", "Pays / marchés mondiaux"),
        "E1": ("De quelle électricité dispose-t-il ?", "Zone de réseau électrique"),
        "E2": ("Quelles pressions locales ?", "Agglomération / bassin"),
        "E3": ("Que disent les dossiers ?", "Campus / site documenté"),
    }

    e3_specific: dict[str, list[dict[str, Any]]] = {
        "ashburn": [
            {
                "id": "doc:ashburn:e3:loudoun",
                "title": "Loudoun County — Data Centers Planning & Public Hearings",
                "publisher": "Loudoun County Government (Virginia)",
                "date": "2025-11-01",
                "language": "en",
                "proof": "declare",
                "url": "https://www.loudoun.gov/5427/Data-Centers",
                "summary": "Registre public d'urbanisme, zonage et comptes-rendus d'audiences publiques sur l'implantation des centres de données.",
                "scale_match": "E3",
                "verified_date": "2026-12-17",
            },
            {
                "id": "doc:ashburn:e3:vadeq",
                "title": "Virginia DEQ — Data Centers Environmental Permits & Monitoring",
                "publisher": "Virginia Department of Environmental Quality",
                "date": "2025-10-01",
                "language": "en",
                "proof": "declare",
                "url": "https://www.deq.virginia.gov/topics-of-interest/data-centers",
                "summary": "Permis qualité de l'air (groupes électrogènes), usages d'eau et suivi environnemental des clusters de Virginie.",
                "scale_match": "E3",
                "verified_date": "2026-12-17",
            },
        ],
        "dublin": [
            {
                "id": "doc:dublin:e3:planning",
                "title": "South Dublin & Kildare County Council — Planning Register",
                "publisher": "An Bord Pleanála / Autorités locales irlandaises",
                "date": "2025-10-15",
                "language": "en",
                "proof": "declare",
                "url": "https://www.pleanala.ie/",
                "summary": "Décisions d'urbanisme et évaluations d'impact environnemental (EIAR) des campus de Dublin et Naas.",
                "scale_match": "E3",
                "verified_date": "2026-12-12",
            }
        ],
        "londres": [
            {
                "id": "doc:londres:e3:slough",
                "title": "Slough Borough Council — Planning Applications Portal",
                "publisher": "Slough Borough Council",
                "date": "2025-09-20",
                "language": "en",
                "proof": "declare",
                "url": "https://www.slough.gov.uk/planning-building-control",
                "summary": "Dossiers de permis de construire et études de raccordement pour la zone industrielle de Slough Trading Estate.",
                "scale_match": "E3",
                "verified_date": "2026-12-12",
            }
        ],
        "marseille": [
            {
                "id": "doc:marseille:e3:icpe",
                "title": "Portail Géorisques / ICPE & Enquêtes publiques Bouches-du-Rhône",
                "publisher": "Préfecture des Bouches-du-Rhône / MTE",
                "date": "2025-11-10",
                "language": "fr",
                "proof": "declare",
                "url": "https://www.georisques.gouv.fr/risques/installations/donnees",
                "summary": "Arrêtés préfectoraux ICPE, études d'impact et dossiers d'enquête publique sur le port de Marseille.",
                "scale_match": "E3",
                "verified_date": "2026-12-12",
            }
        ],
        "gironde": [
            {
                "id": "doc:gironde:e3:mrae",
                "title": "Avis MRAe Nouvelle-Aquitaine & Enquête publique Gauriaguet",
                "publisher": "Mission Régionale d'Autorité environnementale (MRAe)",
                "date": "2025-10-05",
                "language": "fr",
                "proof": "declare",
                "url": "https://www.mrae.developpement-durable.gouv.fr/nouvelle-aquitaine-r20.html",
                "summary": "Avis environnemental et pièces d'enquête publique documentant les enjeux d'eau et d'artificialisation.",
                "scale_match": "E3",
                "verified_date": "2026-12-12",
            }
        ],
        "mumbai": [
            {
                "id": "doc:mumbai:e3:mpcb",
                "title": "Maharashtra Pollution Control Board (MPCB) — Consents & Clearances",
                "publisher": "Maharashtra Pollution Control Board (India)",
                "date": "2025-10-01",
                "language": "en",
                "proof": "declare",
                "url": "https://www.mpcb.gov.in/",
                "summary": "Portail officiel des autorisations environnementales (eau et air) délivrées aux installations industrielles et centres de données du Maharashtra (Navi Mumbai).",
                "scale_match": "E3",
                "verified_date": "2026-12-17",
            },
            {
                "id": "doc:mumbai:e3:moefcc",
                "title": "MoEFCC — Environmental Clearance Portal (SEIAA Maharashtra)",
                "publisher": "Ministry of Environment, Forest and Climate Change (India)",
                "date": "2025-09-01",
                "language": "en",
                "proof": "declare",
                "url": "https://environmentclearance.nic.in/",
                "summary": "Registre national des évaluations d'impact environnemental (EIA) pour les projets dépassant 20 000 m² bâtis.",
                "scale_match": "E3",
                "verified_date": "2026-12-17",
            },
        ],
        "sydney": [
            {
                "id": "doc:sydney:e3:nsw",
                "title": "NSW Major Projects Planning Portal — Data Centres",
                "publisher": "New South Wales Department of Planning",
                "date": "2025-11-12",
                "language": "en",
                "proof": "declare",
                "url": "https://www.planningportal.nsw.gov.au/major-projects",
                "summary": "Études d'impact environnemental (EIS), réponses publiques et décisions d'approbation de l'État de Nouvelle-Galles du Sud.",
                "scale_match": "E3",
                "verified_date": "2026-12-12",
            }
        ],
    }

    # Données multiscalaires distinctes et complémentaires par zone (E0 Monde, E1 Réseau, E2 Cluster, E3 Site)
    e0_data: dict[str, dict[str, Any]] = {
        "ashburn": {
            "global_rank": "1er pôle mondial (« Data Center Alley »)",
            "estimated_market_share": "~12 à 15 % de la capacité cloud mondiale (ordre de grandeur)",
            "connectivity_role": "Nœud transatlantique historique (MAE-East) reliant l'Amérique du Nord à l'Europe.",
            "geopolitics_note": "Concentration majeure des hyperscalers américains (AWS us-east-1, Azure, GCP).",
        },
        "dallas": {
            "global_rank": "Top 5 nord-américain",
            "estimated_market_share": "~3 à 4 % de la capacité mondiale",
            "connectivity_role": "Carrefour fibre sud-central reliant les côtes Est/Ouest et l'Amérique latine.",
            "geopolitics_note": "Forte croissance liée aux méga-clusters IA et à la disponibilité foncière au Texas.",
        },
        "dublin": {
            "global_rank": "Top 4 européen (pôle FLAP-D)",
            "estimated_market_share": "~2 à 3 % de la capacité mondiale (~15 % Europe)",
            "connectivity_role": "Point d'atterrissage des câbles transatlantiques entre États-Unis et UE.",
            "geopolitics_note": "Siège européen fiscal et cloud de plusieurs géants américains.",
        },
        "londres": {
            "global_rank": "2e pôle européen (FLAP-D)",
            "estimated_market_share": "~3 % de la capacité mondiale",
            "connectivity_role": "Hub financier et internet européen majeur (LINX, câbles Atlantique/Mer du Nord).",
            "geopolitics_note": "Soumis à une forte pression réglementaire et réseau dans le corridor M4 (Slough).",
        },
        "marseille": {
            "global_rank": "Top 10 mondial en connectivité sous-marine",
            "estimated_market_share": "< 1 % de la capacité mondiale, mais rôle stratégique de transit",
            "connectivity_role": "Plus de 15 câbles sous-marins reliant l'Europe à l'Afrique, au Moyen-Orient et à l'Asie.",
            "geopolitics_note": "Porte d'entrée méditerranéenne souveraine en plein essor pour l'IA en France.",
        },
        "gironde": {
            "global_rank": "Pôle émergent français (hors métropole parisienne)",
            "estimated_market_share": "Projet isolé (< 0,2 % mondial)",
            "connectivity_role": "Proximité de câbles transatlantiques atterrissant sur la côte aquitaine (Amitié).",
            "geopolitics_note": "Illustre la déconcentration des méga-projets IA hors Île-de-France vers le réseau RTE décarboné.",
        },
        "mumbai": {
            "global_rank": "1er pôle d'Asie du Sud",
            "estimated_market_share": "~2 % de la capacité mondiale (très forte croissance)",
            "connectivity_role": "Atterrissage principal des câbles sous-marins de l'océan Indien.",
            "geopolitics_note": "Exigences de localisation des données en Inde stimulant les campus hyperscale.",
        },
        "singapour": {
            "global_rank": "1er hub d'Asie du Sud-Est",
            "estimated_market_share": "~2 à 3 % de la capacité mondiale",
            "connectivity_role": "Carrefour stratégique entre océan Indien, Chine, Japon et Australie.",
            "geopolitics_note": "Région internationale clé pour les API occidentales et asiatiques (Alibaba Cloud, AWS, GCP).",
        },
        "sydney": {
            "global_rank": "1er pôle d'Océanie (seule zone hémisphère sud en v1)",
            "estimated_market_share": "~1,5 % de la capacité mondiale",
            "connectivity_role": "Tête de pont transpacifique vers les États-Unis et l'Asie du Sud-Est.",
            "geopolitics_note": "Marché très documenté grâce à la transparence des portails publics de Nouvelle-Galles du Sud.",
        },
        "chine_nord": {
            "global_rank": "2e puissance mondiale de calcul IA",
            "estimated_market_share": "~15 à 20 % de la capacité mondiale (estimation agrégée)",
            "connectivity_role": "Dorsale nationale chinoise et programme « Eastern Data, Western Computing ».",
            "geopolitics_note": "Écosystème cloud domestique (Alibaba, ByteDance, Tencent, DeepSeek) sous cadre souverain.",
        },
    }

    e1_data: dict[str, dict[str, Any]] = {
        "ashburn": {
            "grid_operator": "PJM Interconnection / Dominion Energy",
            "mix_pct": {"gaz": 44, "nucleaire": 32, "charbon": 12, "solaire": 7, "eolien": 3, "autres": 2},
            "grid_tension": "Saturation rapide des lignes haute tension ; délais de raccordement portés à plusieurs années.",
            "policy_frame": "Débats sur la prolongation de centrales thermiques et le financement des renforcements réseau.",
        },
        "dallas": {
            "grid_operator": "ERCOT (réseau texan isolé)",
            "mix_pct": {"gaz": 42, "eolien": 25, "solaire": 14, "charbon": 12, "nucleaire": 7},
            "grid_tension": "Réseau isolé à fortes pointes estivales et hivernales ; file d'attente record pour les charges flexibles.",
            "policy_frame": "Obligations d'effacement lors des pics ERCOT ; rapports publics de prévision de charge.",
        },
        "dublin": {
            "grid_operator": "EirGrid (Irlande)",
            "mix_pct": {"gaz": 46, "eolien": 36, "charbon": 4, "solaire": 3, "autres": 11},
            "grid_tension": "Les centres de données dépassent 20 % de la consommation électrique nationale irlandaise.",
            "policy_frame": "Moratoire de fait sur les nouveaux raccordements à Dublin sans production sur site.",
        },
        "londres": {
            "grid_operator": "National Energy System Operator (NESO)",
            "mix_pct": {"eolien": 34, "gaz": 31, "nucleaire": 15, "solaire": 6, "autres": 14},
            "grid_tension": "Goulots d'étranglement à l'ouest de Londres (Slough) retardant certains projets immobiliers et cloud.",
            "policy_frame": "Sortie totale du charbon actée ; classement des centres de données comme infrastructure critique.",
        },
        "marseille": {
            "grid_operator": "RTE (France métropolitaine)",
            "mix_pct": {"nucleaire": 65, "hydraulique": 13, "eolien": 10, "solaire": 5, "gaz": 5, "autres": 2},
            "grid_tension": "Mix très bas carbone, mais renforcements locaux nécessaires sur le port de Marseille.",
            "policy_frame": "Raccordements encadrés par RTE et le code de l'environnement (régime ICPE).",
        },
        "gironde": {
            "grid_operator": "RTE (France métropolitaine)",
            "mix_pct": {"nucleaire": 65, "hydraulique": 13, "eolien": 10, "solaire": 5, "gaz": 5, "autres": 2},
            "grid_tension": "Attractivité du réseau français bas carbone ; nécessité de postes sources dédiés pour les grands projets.",
            "policy_frame": "Procédures d'autorisation environnementale et avis MRAe obligatoires.",
        },
        "mumbai": {
            "grid_operator": "POSOCO / Western Regional Load Despatch Centre",
            "mix_pct": {"charbon": 71, "solaire": 11, "eolien": 9, "hydraulique": 5, "nucleaire": 2, "gaz": 2},
            "grid_tension": "Intensité carbone élevée ; forte croissance de la demande urbaine et industrielle du Maharashtra.",
            "policy_frame": "Incitations publiques aux PPA renouvelables (hors périmètre location-based affiché ici).",
        },
        "singapour": {
            "grid_operator": "Energy Market Authority (EMA)",
            "mix_pct": {"gaz": 94, "solaire": 3, "autres": 3},
            "grid_tension": "Contraintes foncières et énergétiques extrêmes (~7 % de l'électricité nationale).",
            "policy_frame": "Moratoire 2019–2022 remplacé par des appels à projets sélectifs (PUE ≤ 1,3 exigé).",
        },
        "sydney": {
            "grid_operator": "AEMO (National Electricity Market — NSW)",
            "mix_pct": {"charbon": 60, "solaire": 19, "eolien": 13, "hydraulique": 5, "gaz": 3},
            "grid_tension": "Transition charbon → renouvelables en cours ; forte variabilité journalière liée au solaire.",
            "policy_frame": "Planification d'État NSW intégrant l'évaluation énergétique dans les Major Projects.",
        },
        "chine_nord": {
            "grid_operator": "State Grid Corporation of China (Chine du Nord)",
            "mix_pct": {"charbon": 59, "hydraulique": 14, "eolien": 11, "solaire": 9, "nucleaire": 5, "gaz": 2},
            "grid_tension": "Déploiement massif d'éolien/solaire couplé à un socle charbon encore majoritaire (moyenne nationale Ember).",
            "policy_frame": "Objectifs étatiques de PUE maximal et transfert progressif du calcul vers les provinces de l'Ouest.",
        },
    }

    e2_data: dict[str, dict[str, Any]] = {
        "ashburn": {
            "installed_capacity_mw": "> 3 500 MW en service (comté de Loudoun)",
            "cluster_sites_count": "> 200 bâtiments recensés",
            "cooling_typology": "Mix refroidissement évaporatif et boucles fermées à air sec.",
            "local_tensions": "Artificialisation, bruit des groupes électrogènes diesel, lignes haute tension en zone résidentielle.",
        },
        "dallas": {
            "installed_capacity_mw": "~700 à 1 000 MW (Metroplex)",
            "cluster_sites_count": "> 100 sites actifs et extensions IA",
            "cooling_typology": "Refroidissement évaporatif fréquent sous climat chaud ; transition partielle vers liquide direct.",
            "local_tensions": "Pointes de chaleur estivales (> 100 j/an > 30 °C) et disponibilité de la ressource hydrique.",
        },
        "dublin": {
            "installed_capacity_mw": "~1 000 à 1 200 MW (Grand Dublin & Kildare)",
            "cluster_sites_count": "> 80 sites",
            "cooling_typology": "Free-cooling par air extérieur favorisé par le climat océanique frais (WUE bas).",
            "local_tensions": "Conflit principal sur la capacité électrique et les objectifs climatiques nationaux.",
        },
        "londres": {
            "installed_capacity_mw": "~900 à 1 100 MW (Slough & Grand Londres)",
            "cluster_sites_count": "> 90 sites (plus grande concentration UK à Slough)",
            "cooling_typology": "Free-cooling indirect et refroidissement adiabatique.",
            "local_tensions": "Stress hydrique élevé du bassin de la Tamise et saturation du réseau électrique local.",
        },
        "marseille": {
            "installed_capacity_mw": "~150 à 250 MW en service et extension",
            "cluster_sites_count": "~10 sites majeurs (zone portuaire et métropole)",
            "cooling_typology": "Plusieurs sites reliés à une boucle d'eau de mer (Thassalia / refroidissement marin) limitant l'eau douce.",
            "local_tensions": "Débats locaux sur l'emprise portuaire, la chaleur fatale et le partage de la puissance électrique.",
        },
        "gironde": {
            "installed_capacity_mw": "Projet unique de grande échelle (~100 à 250 MW annoncés)",
            "cluster_sites_count": "1 campus hyperscale en instruction (Gauriaguet)",
            "cooling_typology": "Systèmes en circuit fermé mis en avant dans le dossier, discutés en enquête publique.",
            "local_tensions": "Conflit documenté sur l'usage de l'eau (nappes profondes en déficit) et la consommation d'espaces naturels.",
        },
        "mumbai": {
            "installed_capacity_mw": "~500 à 700 MW (Navi Mumbai / Thane)",
            "cluster_sites_count": "> 40 sites",
            "cooling_typology": "Groupes frigorifiques haute capacité sous climat tropical chaud et humide (PUE/WUE élevés).",
            "local_tensions": "Pression hydrique extrême hors mousson et densité urbaine très forte.",
        },
        "singapour": {
            "installed_capacity_mw": "~1 000 MW plafonnés et alloués par l'État",
            "cluster_sites_count": "> 70 sites (souvent multi-étages)",
            "cooling_typology": "Refroidissement tropical haute efficacité ; recours partiel à l'eau recyclée (NEWater).",
            "local_tensions": "Rareté foncière absolue poussant les nouveaux projets vers Johor (Malaisie) et Batam (Indonésie).",
        },
        "sydney": {
            "installed_capacity_mw": "~700 à 900 MW (Ouest de Sydney / Macquarie Park)",
            "cluster_sites_count": "> 50 sites",
            "cooling_typology": "Boucles fermées et refroidissement hybride sous climat tempéré chaud.",
            "local_tensions": "Gestion des pics estivaux, eau potable urbaine et riverains des zones industrielles.",
        },
        "chine_nord": {
            "installed_capacity_mw": "> 2 000 MW estimés (axe Pékin – Zhangjiakou – Langfang)",
            "cluster_sites_count": "Grands parcs industriels dédiés (données agrégées)",
            "cooling_typology": "Free-cooling hivernal à Zhangjiakou, refroidissement liquide croissant pour les clusters GPU.",
            "local_tensions": "Stress hydrique structurellement extrême de la plaine de Chine du Nord (bassin du Haihe).",
        },
    }

    e3_data: dict[str, dict[str, Any]] = {
        "ashburn": {
            "case_type": "Zonage & audiences publiques du comté de Loudoun",
            "key_dossier_facts": [
                "Encadrement des distances aux habitations et seuils acoustiques des groupes électrogènes.",
                "Publication des permis de construire et permis qualité de l'air (Virginia DEQ).",
            ],
            "public_consultation": "Audiences publiques du Board of Supervisors ouvertes et archivées en ligne.",
        },
        "dublin": {
            "case_type": "Registres d'urbanisme et évaluations EIAR (An Bord Pleanála)",
            "key_dossier_facts": [
                "Plusieurs refus ou conditions strictes liés à la capacité du réseau EirGrid.",
                "Rapports EIAR détaillant surfaces, puissances de secours et bilans gaz/électricité.",
            ],
            "public_consultation": "Observations citoyennes et décisions motivées accessibles publiquement.",
        },
        "londres": {
            "case_type": "Permis d'urbanisme (Slough Borough Council)",
            "key_dossier_facts": [
                "Dossiers publics précisant emprise au sol, hauteur des bâtiments et raccordements électriques.",
                "Études acoustiques et plans de gestion des eaux pluviales joints aux demandes.",
            ],
            "public_consultation": "Consultation publique en ligne sur chaque demande de permis.",
        },
        "marseille": {
            "case_type": "Autorisations environnementales ICPE & enquêtes publiques",
            "key_dossier_facts": [
                "Arrêtés préfectoraux fixant les volumes de fioul de secours et les seuils de rejets.",
                "Documentation publique des boucles de refroidissement marin et de valorisation de chaleur fatale.",
            ],
            "public_consultation": "Dossiers d'enquête publique et avis de l'Autorité environnementale publiés.",
        },
        "gironde": {
            "case_type": "Avis MRAe Nouvelle-Aquitaine & enquête publique (Gauriaguet)",
            "key_dossier_facts": [
                "Avis MRAe pointant les enjeux de consommation électrique, d'eau et de compensation écologique.",
                "Pièces détaillant l'artificialisation des sols et le raccordement au réseau RTE.",
            ],
            "public_consultation": "Enquête publique locale ayant suscité une forte participation citoyenne.",
        },
        "mumbai": {
            "case_type": "Autorisations environnementales (portail PARIVESH — Maharashtra)",
            "key_dossier_facts": [
                "Déclarations de surface bâtie, besoins en eau et capacité des générateurs de secours.",
                "Conditions de recyclage des eaux usées (STP) imposées dans les certificats environnementaux.",
            ],
            "public_consultation": "Fiches d'instruction et décisions consultables sur le portail national PARIVESH.",
        },
        "sydney": {
            "case_type": "NSW Major Projects — Études d'impact (EIS) et décisions d'État",
            "key_dossier_facts": [
                "Dossiers complets : puissance IT, consommation d'eau estimée, bilan GES et trafic chantier.",
                "Réponses formelles des promoteurs aux observations des riverains et agences publiques.",
            ],
            "public_consultation": "Exposition publique systématique avec publication intégrale des contributions.",
        },
    }

    result: dict[str, dict[str, dict[str, Any]]] = {}
    for zone in zones_data["zones"]:
        zid = zone["id"]
        zname = zone["name"]
        result[zid] = {}
        for scale, (question, resolution) in scale_meta.items():
            if scale == "E0":
                docs = [
                    {
                        "id": f"doc:{zid}:e0:iea",
                        "title": "IEA — Energy and AI (Data Centres & Electricity Demand)",
                        "publisher": "Agence Internationale de l'Énergie (IEA)",
                        "date": "2025-04-10",
                        "language": "en",
                        "proof": "rapporte",
                        "url": "https://www.iea.org/reports/energy-and-ai",
                        "summary": f"Rapport spécial de l'AIE sur la concentration mondiale des capacités de calcul et la place de {zname} dans les grands marchés cloud.",
                        "scale_match": "E0",
                        "verified_date": "2026-12-17",
                    }
                ]
                available = True
                unavailable_reason = None
                s_data = e0_data[zid]
            elif scale == "E1":
                docs = [
                    {
                        "id": f"doc:{zid}:e1:ember",
                        "title": f"Ember — Mix électrique et intensité carbone ({zone['grid_zone']})",
                        "publisher": "Ember Energy",
                        "date": "2025-06-01",
                        "language": "en",
                        "proof": "rapporte" if zid != "chine_nord" else "modelise",
                        "url": "https://ember-energy.org/data/yearly-electricity-data/",
                        "summary": f"Structure de production électrique et intensité location-based pour la zone réseau {zone['grid_zone']}.",
                        "scale_match": "E1",
                        "verified_date": "2026-12-12",
                    }
                ]
                available = True
                unavailable_reason = None
                s_data = e1_data[zid]
            elif scale == "E2":
                docs = [
                    {
                        "id": f"doc:{zid}:e2:aqueduct",
                        "title": f"WRI Aqueduct 4.0 & ERA5 — Contexte territorial ({zname})",
                        "publisher": "World Resources Institute / Copernicus",
                        "date": "2025-01-15",
                        "language": "en",
                        "proof": "contexte",
                        "url": "https://www.wri.org/aqueduct",
                        "summary": f"Pressions hydriques de bassin et normales thermiques 1991–2020 autour de {zname} (contexte ≠ effet individuel).",
                        "scale_match": "E2",
                        "verified_date": "2026-12-12",
                    }
                ]
                available = True
                unavailable_reason = None
                s_data = e2_data[zid]
            else:
                available = bool(zone["e3_available"])
                unavailable_reason = zone.get("e3_unavailable_reason")
                docs = e3_specific.get(zid, []) if available else []
                s_data = e3_data.get(zid, {}) if available else {}

            result[zid][scale] = {
                "zone_id": zid,
                "scale": scale,
                "question": question,
                "resolution": resolution,
                "available": available,
                "unavailable_reason": unavailable_reason,
                "scale_data": s_data,
                "documents": docs,
            }
    return result
