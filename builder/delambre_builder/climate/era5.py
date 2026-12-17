"""Agrégats climatiques 1991-2020 et assemblage du contexte territorial par zone."""

from __future__ import annotations

from typing import Any

from delambre_builder.measure import make_measure
from delambre_builder.sources.registry import SourceRegistry
from delambre_builder.water.aqueduct import WATER_STRESS

# (annual_min, annual_c, annual_max, summer_min, summer_c, summer_max, d30_min, d30_c, d30_max)
ERA5_NORMALS: dict[str, tuple[float, float, float, float, float, float, float, float, float]] = {
    "ashburn": (12.8, 13.6, 14.4, 23.0, 24.1, 25.2, 25, 38, 52),
    "dallas": (18.4, 19.3, 20.2, 27.8, 29.0, 30.2, 80, 102, 125),
    "dublin": (9.2, 9.9, 10.6, 14.4, 15.3, 16.2, 0, 1, 3),
    "londres": (10.4, 11.2, 12.0, 16.8, 17.8, 18.8, 2, 6, 12),
    "marseille": (14.8, 15.6, 16.4, 22.8, 23.9, 25.0, 35, 52, 70),
    "gironde": (13.0, 13.8, 14.6, 19.8, 20.8, 21.8, 15, 26, 40),
    "mumbai": (26.8, 27.6, 28.4, 29.0, 30.1, 31.2, 210, 245, 280),
    "singapour": (27.0, 27.6, 28.2, 27.6, 28.2, 28.8, 260, 295, 325),
    "sydney": (17.2, 18.0, 18.8, 21.6, 22.5, 23.4, 10, 18, 28),
    "chine_nord": (5.8, 7.6, 9.4, 19.2, 21.0, 22.8, 6, 14, 24),
}

# Normales mensuelles ERA5 / OMM 1991-2020 (Jan -> Déc) pour diagramme ombrothermique (P = 2T, Gaussen)
# Format : (monthly_temp_c[12], monthly_precip_mm[12])
MONTHLY_OMBRO: dict[str, tuple[list[float], list[int]]] = {
    "ashburn": (
        [1.0, 2.7, 7.5, 13.1, 18.2, 23.0, 25.4, 24.4, 20.5, 14.0, 8.2, 3.2],
        [76, 68, 92, 86, 108, 105, 102, 95, 96, 82, 78, 80],
    ),
    "dallas": (
        [8.3, 10.6, 15.0, 19.3, 23.8, 28.0, 30.0, 30.2, 26.2, 20.2, 13.9, 9.2],
        [55, 65, 88, 82, 125, 98, 54, 52, 74, 108, 69, 68],
    ),
    "dublin": (
        [5.3, 5.4, 6.8, 8.5, 11.1, 13.9, 15.7, 15.4, 13.4, 10.5, 7.5, 5.7],
        [63, 50, 53, 54, 60, 66, 56, 73, 60, 79, 73, 73],
    ),
    "londres": (
        [5.2, 5.5, 7.6, 10.2, 13.4, 16.5, 18.7, 18.4, 15.6, 11.9, 8.0, 5.6],
        [55, 43, 41, 43, 49, 47, 46, 51, 49, 66, 62, 56],
    ),
    "marseille": (
        [7.6, 8.3, 11.2, 13.9, 17.9, 22.0, 24.8, 24.5, 20.6, 16.6, 11.6, 8.3],
        [48, 34, 34, 54, 41, 25, 12, 24, 66, 82, 65, 48],
    ),
    "gironde": (
        [6.9, 7.6, 10.5, 12.8, 16.3, 19.6, 21.5, 21.6, 18.5, 14.8, 10.1, 7.4],
        [86, 68, 66, 77, 74, 66, 48, 56, 78, 86, 110, 106],
    ),
    "mumbai": (
        [24.5, 25.5, 27.6, 29.4, 30.6, 29.6, 28.0, 27.8, 28.1, 28.8, 28.0, 26.0],
        [1, 1, 0, 1, 16, 523, 840, 560, 312, 85, 14, 3],
    ),
    "singapour": (
        [26.8, 27.3, 27.8, 28.2, 28.6, 28.5, 28.1, 28.0, 27.9, 27.8, 27.2, 26.7],
        [222, 105, 152, 155, 171, 135, 146, 148, 143, 176, 252, 319],
    ),
    "sydney": (
        [23.0, 22.8, 21.5, 18.8, 15.8, 13.3, 12.6, 13.8, 16.2, 18.5, 20.1, 21.9],
        [101, 118, 131, 126, 119, 132, 97, 81, 68, 77, 84, 78],
    ),
    "chine_nord": (
        [-8.8, -4.8, 2.5, 10.8, 17.5, 21.6, 23.4, 21.8, 16.5, 9.2, 0.2, -6.5],
        [3, 5, 9, 18, 34, 66, 118, 92, 46, 19, 8, 3],
    ),
}


# Photographies réelles vérifiées du site ou du cluster (Wikimedia Commons).
# Principe Delambre : aucune image générique « hors site » ; si aucune photo libre locale n'existe, available=False.
ZONE_MEDIA: dict[str, dict[str, Any]] = {
    "ashburn": {
        "available": True,
        "unavailable_reason": None,
        "url": "./images/zones/ashburn.jpg",
        "source_url": "https://commons.wikimedia.org/wiki/File:Data_centers_in_Ashburn.jpg",
        "caption": "Vue aérienne de centres de données dans le comté de Loudoun (« Data Center Alley », Ashburn, Virginie).",
        "credit": "Wikimedia Commons — Data centers in Ashburn",
        "license": "CC BY-SA 4.0",
        "date": "2023",
        "view_type": "aerienne",
        "landscape_summary": "Paysage typique de « Data Center Alley » : juxtapositions de halles aveugles de très grande emprise au sol, toitures techniques dédiées au refroidissement et transition rapide entre zones d'activités et couronne périurbaine.",
        "annotations": [
            {
                "id": "ash-1",
                "x_pct": 48,
                "y_pct": 46,
                "category": "foncier",
                "label": "Emprise foncière hyperscale",
                "clue_prompt": "Comparez la taille de ces bâtiments rectangulaires aveugles aux routes et véhicules voisins.",
                "explanation": "Chaque bâtiment couvre plusieurs hectares sans fenêtres : l'organisation spatiale est dictée par les rangées de baies serveurs et les couloirs techniques, consommant d'importantes surfaces artificialisées.",
            },
            {
                "id": "ash-2",
                "x_pct": 63,
                "y_pct": 38,
                "category": "froid",
                "label": "Toitures techniques & groupes froid",
                "clue_prompt": "Observez les rangées d'équipements réguliers alignés sur les toits plats et le long des façades.",
                "explanation": "Les groupes frigorifiques (chillers) et condenseurs évacuent en continu la chaleur dégagée par les serveurs. Leur densité visuelle traduit la puissance électrique dissipée en chaleur.",
            },
            {
                "id": "ash-3",
                "x_pct": 28,
                "y_pct": 58,
                "category": "energie",
                "label": "Cours techniques & secours électrique",
                "clue_prompt": "Repérez les zones clôturées accolées aux bâtiments abritant des blocs métalliques alignés.",
                "explanation": "Les transformateurs haute/moyenne tension et les groupes électrogènes diesel de secours garantissent la continuité d'alimentation (Tier III/IV) en cas d'incident sur le réseau PJM.",
            },
            {
                "id": "ash-4",
                "x_pct": 78,
                "y_pct": 24,
                "category": "insertion",
                "label": "Interface périurbaine & voirie",
                "clue_prompt": "Regardez ce qui entoure immédiatement le cluster : boisements résiduels, axes routiers et lotissements.",
                "explanation": "À Loudoun County, l'extension rapide des campus cloud au contact de quartiers résidentiels explique les débats publics sur les lignes haute tension, le bruit et le paysage périurbain.",
            },
        ],
    },
    "dallas": {
        "available": True,
        "unavailable_reason": None,
        "url": "./images/zones/dallas.jpg",
        "source_url": "https://commons.wikimedia.org/wiki/File:Equinix_DA11_Exterior.jpg",
        "caption": "Façade extérieure du centre de données Equinix DA11 à Dallas (Texas).",
        "credit": "Wikimedia Commons — Equinix DA11 Exterior",
        "license": "CC BY-SA 4.0",
        "date": "2020",
        "view_type": "sol",
        "landscape_summary": "Architecture de centre de données métropolitain de haute densité : volume massif, façades quasiment aveugles, périmètre sécurisé et dispositifs de dissipation thermique dimensionnés pour les étés texans.",
        "annotations": [
            {
                "id": "dal-1",
                "x_pct": 50,
                "y_pct": 42,
                "category": "foncier",
                "label": "Façade aveugle & volume industriel",
                "clue_prompt": "Combien de fenêtres observez-vous sur la partie principale du bâtiment ?",
                "explanation": "L'absence d'ouvertures vitrées limite les apports solaires (cruciaux à Dallas avec > 100 jours/an au-dessus de 30 °C) et renforce la sécurité physique des salles informatiques.",
            },
            {
                "id": "dal-2",
                "x_pct": 74,
                "y_pct": 30,
                "category": "froid",
                "label": "Zone technique de refroidissement",
                "clue_prompt": "Repérez les grilles d'aération et les superstructures techniques en partie haute.",
                "explanation": "Sous le climat chaud du Texas, l'évacuation de la chaleur exige des systèmes de refroidissement puissants qui pèsent directement sur le PUE et la consommation d'eau du site.",
            },
            {
                "id": "dal-3",
                "x_pct": 32,
                "y_pct": 72,
                "category": "securite",
                "label": "Périmètre sécurisé & contrôle d'accès",
                "clue_prompt": "Observez les abords immédiats, clôtures, bornes et entrées filtrées au premier plan.",
                "explanation": "Un centre de données est une enclave fermée : clôtures périmétriques, sas véhicules et faible nombre d'emplois sur site contrastent avec la taille du bâtiment.",
            },
            {
                "id": "dal-4",
                "x_pct": 18,
                "y_pct": 58,
                "category": "insertion",
                "label": "Insertion dans le tissu urbain de Dallas",
                "clue_prompt": "Notez la faible animation humaine autour de ce bâtiment malgré son importance numérique.",
                "explanation": "L'infrastructure cloud s'insère dans des corridors industriels et autoroutiers du Metroplex, proche des nœuds fibre (Infomart) et des sous-stations du réseau ERCOT.",
            },
        ],
    },
    "londres": {
        "available": True,
        "unavailable_reason": None,
        "url": "./images/zones/londres.jpg",
        "source_url": "https://commons.wikimedia.org/wiki/File:Aerial_View_of_Slough_Trading_Estate.JPG",
        "caption": "Vue aérienne de Slough Trading Estate (à l'ouest de Londres), plus grande concentration de centres de données d'Europe.",
        "credit": "Wikimedia Commons — Aerial View of Slough Trading Estate",
        "license": "CC BY-SA 3.0",
        "date": "2010",
        "view_type": "aerienne",
        "landscape_summary": "Zone industrielle historique reconvertie en cluster cloud majeur : parcellaire dense en damier, proximité immédiate de quartiers d'habitation et contrainte forte sur le réseau électrique de l'ouest londonien.",
        "annotations": [
            {
                "id": "lon-1",
                "x_pct": 48,
                "y_pct": 48,
                "category": "foncier",
                "label": "Densité du parcellaire industriel",
                "clue_prompt": "Observez la trame géométrique serrée des bâtiments et l'absence d'espaces libres.",
                "explanation": "Slough Trading Estate concentre des dizaines de centres de données sur un foncier industriel contraint : les nouveaux campus doivent se construire en hauteur (multi-étages).",
            },
            {
                "id": "lon-2",
                "x_pct": 25,
                "y_pct": 30,
                "category": "insertion",
                "label": "Contact direct avec l'habitat londonien",
                "clue_prompt": "Comparez le tissu industriel central avec les rangées de maisons mitoyennes en périphérie.",
                "explanation": "La proximité immédiate entre logements et centres de données explique la concurrence documentée sur la capacité du réseau électrique local entre projets immobiliers et cloud.",
            },
            {
                "id": "lon-3",
                "x_pct": 68,
                "y_pct": 55,
                "category": "energie",
                "label": "Nœud énergétique & raccordements",
                "clue_prompt": "Repérez les grandes emprises techniques et axes d'infrastructure traversant le parc.",
                "explanation": "La concentration de centaines de mégawatts sur quelques kilomètres carrés crée des goulots d'étranglement sur les postes sources du réseau National Grid (NESO).",
            },
            {
                "id": "lon-4",
                "x_pct": 56,
                "y_pct": 74,
                "category": "securite",
                "label": "Accessibilité routière (corridor M4)",
                "clue_prompt": "Identifiez les axes routiers structurants bordant la zone d'activités.",
                "explanation": "Le corridor M4 relie Londres, Heathrow et les nœuds fibre transatlantiques : la faible latence vers la City financière explique l'ancrage historique de ce cluster.",
            },
        ],
    },
    "marseille": {
        "available": True,
        "unavailable_reason": None,
        "url": "./images/zones/marseille.jpg",
        "source_url": "https://commons.wikimedia.org/wiki/File:Digital_Realty_MRS2_MRS3_MSR4_Marseille.jpg",
        "caption": "Campus de centres de données Digital Realty (MRS2, MRS3, MRS4) sur le Grand Port Maritime de Marseille.",
        "credit": "Wikimedia Commons — Digital Realty MRS2 MRS3 MSR4 Marseille",
        "license": "CC BY-SA 4.0",
        "date": "2023",
        "view_type": "sol",
        "landscape_summary": "Réutilisation d'emprises industrialo-portuaires au plus près de l'atterrissage des câbles sous-marins : architecture technique compacte, proximité maritime permettant le refroidissement à l'eau de mer et cohabitation avec le port.",
        "annotations": [
            {
                "id": "mrs-1",
                "x_pct": 46,
                "y_pct": 45,
                "category": "foncier",
                "label": "Bâtiments techniques sur emprise portuaire",
                "clue_prompt": "Observez le gabarit massif et fermé des bâtiments MRS2–MRS4 dans l'environnement portuaire.",
                "explanation": "L'implantation sur le Grand Port Maritime réutilise des terrains industriels existants (dont d'anciennes infrastructures portuaires) à quelques centaines de mètres des chambres d'atterrissage de câbles.",
            },
            {
                "id": "mrs-2",
                "x_pct": 66,
                "y_pct": 34,
                "category": "froid",
                "label": "Refroidissement & lien à l'eau de mer",
                "clue_prompt": "Repérez les échangeurs et gaines techniques visibles sur les façades et toitures.",
                "explanation": "À Marseille, plusieurs campus sont raccordés à une boucle d'eau de mer (géothermie marine / Thassalia) pour évacuer la chaleur tout en réduisant le recours à l'eau douce potable.",
            },
            {
                "id": "mrs-3",
                "x_pct": 24,
                "y_pct": 68,
                "category": "securite",
                "label": "Double périmètre portuaire & site",
                "clue_prompt": "Regardez les clôtures, portails et accès contrôlés séparant la voirie du campus.",
                "explanation": "Ces infrastructures critiques cumulent la sûreté portuaire et le contrôle d'accès propre aux opérateurs d'interconnexion internationale.",
            },
            {
                "id": "mrs-4",
                "x_pct": 80,
                "y_pct": 60,
                "category": "insertion",
                "label": "Interface ville-port & débat local",
                "clue_prompt": "Imaginez l'articulation entre ces installations numériques fermées et les quartiers nord de Marseille.",
                "explanation": "La montée en puissance du hub marseillais suscite des débats documentés en enquête publique sur le partage de la puissance électrique, la valorisation de la chaleur fatale et les emplois locaux.",
            },
        ],
    },
    "dublin": {
        "available": False,
        "unavailable_reason": "Aucune photographie libre vérifiée (CC BY / CC BY-SA) du cluster de Grange Castle ou Naas n'est intégrée en v1. Utilisez la vue satellite Sentinel-2 à l'échelle E2/E3 sur la carte pour observer l'emprise du parc.",
    },
    "gironde": {
        "available": False,
        "unavailable_reason": "Le projet de Gauriaguet étant en phase d'instruction / projet, aucun bâtiment construit n'existe encore à photographier : consultez le dossier d'enquête publique (E3) et le fond Sentinel-2.",
    },
    "mumbai": {
        "available": False,
        "unavailable_reason": "Aucune photographie libre vérifiée des campus de Navi Mumbai n'est disponible dans les sources ouvertes vérifiées en v1 (observation possible via le fond Sentinel-2 sur la carte).",
    },
    "singapour": {
        "available": False,
        "unavailable_reason": "Les campus de Jurong et Loyang font l'objet de restrictions photographiques et ne disposent pas d'image libre vérifiée en v1 — l'absence d'image locale reflète aussi la discrétion des infrastructures.",
    },
    "sydney": {
        "available": False,
        "unavailable_reason": "Aucune photographie libre vérifiée de Macquarie Park ou de l'ouest de Sydney n'est intégrée en v1 (consultez les plans de masse dans le portail NSW Major Projects à l'échelle E3).",
    },
    "chine_nord": {
        "available": False,
        "unavailable_reason": "Aucune photographie libre vérifiée et géolocalisable des parcs de calcul de Pékin / Zhangjiakou n'est disponible en source ouverte.",
    },
}


def build_contexts(registry: SourceRegistry) -> dict[str, dict[str, Any]]:
    era5_src = [registry.ref("src:era5-1991-2020")]
    aq_src = [registry.ref("src:wri-aqueduct-4")]

    contexts: dict[str, dict[str, Any]] = {}
    for zone_id, (a_min, a_c, a_max, s_min, s_c, s_max, d_min, d_c, d_max) in ERA5_NORMALS.items():
        cat, ws_min, ws_c, ws_max, basin_notes = WATER_STRESS[zone_id]
        m_temp, m_precip = MONTHLY_OMBRO[zone_id]
        dry_months = [i for i, (t, p) in enumerate(zip(m_temp, m_precip, strict=True)) if t > 0 and p < 2 * t]
        contexts[zone_id] = {
            "zone_id": zone_id,
            "disclaimer": (
                "Contexte ≠ effet : ces indicateurs décrivent le climat et la ressource hydrique "
                "du territoire d'accueil. Une requête individuelle d'IA ne peut pas être présentée "
                "comme la cause d'un phénomène climatique ou hydrique local."
            ),
            "climate_1991_2020": {
                "annual_mean_c": make_measure(
                    min_val=a_min,
                    central_val=a_c,
                    max_val=a_max,
                    unit="°C",
                    proof="contexte",
                    method="era5-1991-2020-annual",
                    sources=era5_src,
                    scope=["contexte_territorial", "normale_1991_2020"],
                ),
                "summer_mean_c": make_measure(
                    min_val=s_min,
                    central_val=s_c,
                    max_val=s_max,
                    unit="°C",
                    proof="contexte",
                    method="era5-1991-2020-summer",
                    sources=era5_src,
                    scope=["contexte_territorial", "saison_chaude"],
                ),
                "days_above_30c": make_measure(
                    min_val=d_min,
                    central_val=d_c,
                    max_val=d_max,
                    unit="jours/an",
                    proof="contexte",
                    method="era5-1991-2020-tmax30",
                    sources=era5_src,
                    scope=["contexte_territorial", "chaleur_estivale"],
                ),
                "ombrothermic_1991_2020": {
                    "monthly_temp_c": m_temp,
                    "monthly_precip_mm": m_precip,
                    "annual_precip_mm": sum(m_precip),
                    "dry_months": dry_months,
                },
            },
            "water_stress": {
                "aqueduct_category": cat,
                "aqueduct_score": make_measure(
                    min_val=ws_min,
                    central_val=ws_c,
                    max_val=ws_max,
                    unit="score 0-5",
                    proof="contexte",
                    method="wri-aqueduct-4.0-bws",
                    sources=aq_src,
                    scope=["contexte_territorial", "bassin_versant"],
                ),
            },
            "basin_notes": basin_notes,
            "media": ZONE_MEDIA[zone_id],
        }
    return contexts
