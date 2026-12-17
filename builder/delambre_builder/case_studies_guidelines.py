"""Consignes guidées pédagogiques (introduction, conclusion, activité Delambre) pour les 10 études de cas."""

from __future__ import annotations

from typing import Any

COMMON_ANALYSE = (
    "Je souligne les mots-clés et je repère le lieu. "
    "Je choisis les documents de la liasse pour chaque partie du plan."
)

COMMON_QQCOQP = (
    "Dans chaque document, je note la nature, l'auteur, la date, l'échelle (E0 à E3) "
    "et le type de point de vue. J'applique QQCOQP : Qui ? Quoi ? Où ? Comment ? Quand ? Pourquoi ? "
    "Je relève au moins un chiffre ou un fait précis par document."
)

COMMON_PROOF_REMINDER = (
    "Je note pour chaque donnée relevée son badge de preuve (mesuré, déclaré, rapporté, modélisé, "
    "contexte, non déterminable) et je retiens que les indicateurs de contexte ne prouvent pas "
    "un effet local (« Contexte ≠ effet »)."
)

COMMON_REFORMULATION = (
    "Je reformule le sujet avec mes mots et j'ajoute le contexte (localisation, échelle, enjeux)."
)

COMMON_BILAN_DESC = (
    "Je reprends ce que j'ai relevé dans les documents et sur Delambre (lieux, chiffres, échelles)."
)

COMMON_BILAN_EXPL = (
    "J'explique les raisons de cette situation et ses effets sur l'espace, l'énergie et l'eau."
)


def _make_guideline(
    *,
    question: str,
    delambre_activity: str,
    terms: str,
    plan_part1: str,
    plan_part2: str,
    opening: str,
) -> dict[str, Any]:
    return {
        "question": question,
        "analyse": COMMON_ANALYSE,
        "qqcoqp": COMMON_QQCOQP,
        "delambre_activity": delambre_activity,
        "proof_reminder": COMMON_PROOF_REMINDER,
        "intro": {
            "terms": terms,
            "reformulation": COMMON_REFORMULATION,
            "plan_part1": plan_part1,
            "plan_part2": plan_part2,
        },
        "conclusion": {
            "description": COMMON_BILAN_DESC,
            "explanation": COMMON_BILAN_EXPL,
            "opening": opening,
        },
    }


CASE_STUDY_GUIDELINES: dict[str, dict[str, Any]] = {
    "ashburn": _make_guideline(
        question=(
            "Comment l'urbanisation liée aux centres de données transforme-t-elle l'occupation du sol "
            "dans les comtés de Loudoun et de Prince William, et quelles consommations électriques "
            "et nuisances en résultent ?"
        ),
        delambre_activity=(
            "Comparer la carte du doc. 1 à la fiche E2 Delambre (puissance, densité de sites). "
            "Lire le mix électrique E1. Utiliser la visionneuse paysagère (groupes froid, emprise foncière). "
            "Ouvrir le dossier E3 de la zone."
        ),
        terms="Je définis : centre de données ; urbanisation ; occupation du sol (zonage) ; consommation électrique.",
        plan_part1=(
            "I. L'urbanisation et l'occupation du sol : où s'implantent les centres de données, "
            "sur quels terrains, selon quel zonage ? (doc. 1, 4, 6, 7)"
        ),
        plan_part2=(
            "II. Les besoins en électricité et les nuisances : quelles lignes, quelles consommations d'eau, "
            "quelles gênes pour les territoires voisins ? (doc. 3, 5, 8 ; et doc. 6 pour la production d'électricité sur site)"
        ),
        opening="Comparer avec un autre pôle d'Amérique du Nord (cas 2) ou avec un pôle européen (cas 3 ou 4).",
    ),
    "dallas": _make_guideline(
        question=(
            "Aux échelles de l'État, de l'agglomération et du site, comment les centres de données "
            "s'inscrivent-ils dans l'espace texan et mobilisent-ils eau et électricité ?"
        ),
        delambre_activity=(
            "Suivre l'emboîtement E1 → E2 sur le globe. Lire le mix E1 et le comparer au doc. 4. "
            "Le palier E3 est verrouillé : lire la fiche « E3 non disponible : pourquoi » et la rapprocher "
            "du doc. 1 (informations difficiles à trouver). Utiliser la visionneuse paysagère."
        ),
        terms="Je définis : échelle (E1, E2, E3) ; réseau ERCOT ; grande charge électrique ; ressource en eau.",
        plan_part1=(
            "I. Une implantation à plusieurs échelles : de la carte du Texas (doc. 1) à l'agglomération "
            "(doc. 3) et au site (doc. 5, 7). (doc. 1, 3, 5, 7)"
        ),
        plan_part2=(
            "II. Des ressources mobilisées et un cadre de régulation : eau, électricité, loi et gestion "
            "du réseau. (doc. 2, 4, 6, 8)"
        ),
        opening="Comparer un réseau isolé (ERCOT) avec un réseau interconnecté (cas 3, 4 ou 5).",
    ),
    "dublin": _make_guideline(
        question=(
            "Comment l'Irlande concentre-t-elle ses centres de données autour de Dublin, "
            "et quelles pressions cela exerce-t-il sur le réseau électrique et l'eau ?"
        ),
        delambre_activity=(
            "Rapprocher la part de 23 % du doc. 1 du mix électrique E1 irlandais. "
            "Lire la puissance E2. Ouvrir le dossier E3 (EIAR de Naas) et le comparer au doc. 5."
        ),
        terms="Je définis : concentration spatiale ; raccordement au réseau ; zone contrainte ; refroidissement.",
        plan_part1=(
            "I. Une concentration autour de Dublin : politique de raccordement, zones contraintes, "
            "zonage de Naas. (doc. 2, 3, 4, 5)"
        ),
        plan_part2=(
            "II. Des pressions sur l'électricité et l'eau : part dans la consommation nationale, "
            "consommation d'eau, nuisances locales. (doc. 1, 6, 7, 8)"
        ),
        opening="Comparer avec un autre pays où les centres de données pèsent lourd dans la consommation (cas 8).",
    ),
    "londres": _make_guideline(
        question=(
            "Comment une ancienne zone industrielle de l'ouest de Londres est-elle devenue un pôle "
            "de centres de données, et avec quelles contraintes électriques et environnementales ?"
        ),
        delambre_activity=(
            "Utiliser la visionneuse paysagère de Slough. Lire le mix E1 et la puissance E2. "
            "Ouvrir le dossier E3 et le comparer au doc. 7 (groupes diesel)."
        ),
        terms="Je définis : zone industrielle ; zone de planification simplifiée ; capacité du réseau ; groupe électrogène.",
        plan_part1=(
            "I. Une reconversion de l'espace : héritage industriel, fibre optique, "
            "décisions d'aménagement. (doc. 1, 2, 4, 5)"
        ),
        plan_part2=(
            "II. Des contraintes électriques et environnementales : eau, alimentation électrique, "
            "qualité de l'air, saturation du réseau. (doc. 3, 6, 7, 8)"
        ),
        opening="Comparer avec une autre reconversion d'espace (cas 5, Marseille).",
    ),
    "marseille": _make_guideline(
        question=(
            "Comment Marseille combine-t-elle sa position de porte d'entrée des câbles sous-marins "
            "et la reconversion de friches portuaires, et quels besoins en énergie et en eau en découlent ?"
        ),
        delambre_activity=(
            "Situer Marseille dans le réseau de câbles (E0). Comparer la puissance E2 aux 20 MW du doc. 5. "
            "Utiliser la visionneuse paysagère. Ouvrir le dossier E3 (avis de la MRAe)."
        ),
        terms="Je définis : câble sous-marin ; friche portuaire ; hébergement de données ; MW.",
        plan_part1=(
            "I. Un site d'interface : câbles, carte des sites, orientations métropolitaines, "
            "reconversion du silo. (doc. 1, 2, 3, 4)"
        ),
        plan_part2=(
            "II. Des besoins en énergie et en eau : puissances, galerie d'eau, "
            "ligne à très haute tension. (doc. 5, 6, 7, 8)"
        ),
        opening="Comparer avec un autre pôle d'interface (cas 8, Singapour, ou cas 7, Mumbai).",
    ),
    "gironde": _make_guideline(
        question=(
            "Comment un projet logistique devient-il un projet de campus de centres de données en Gironde, "
            "et quels besoins en électricité et en eau annonce-t-il pour un territoire rural ?"
        ),
        delambre_activity=(
            "Lire le mix électrique français (E1). Comparer 400 MW à la capacité E2. "
            "Ouvrir le dossier E3 et distinguer ce qui est déclaré de ce qui est mesuré (badges de preuve)."
        ),
        terms="Je définis : campus de centres de données ; zone d'activité ; changement d'affectation ; nappe profonde.",
        plan_part1=(
            "I. Un changement d'usage d'un terrain : du projet logistique au campus de centres de données. "
            "(doc. 1, 2, 3, 4)"
        ),
        plan_part2=(
            "II. Des besoins annoncés pour un territoire rural : puissance, eau, nappes. (doc. 5, 6, 7)"
        ),
        opening="Comparer avec un territoire rural touché par le même phénomène (cas 1, comtés ruraux de Virginie).",
    ),
    "mumbai": _make_guideline(
        question=(
            "Comment la région de Mumbai est-elle aménagée en pôle numérique d'Asie, "
            "et quel est le coût énergétique et hydrique de cette croissance ?"
        ),
        delambre_activity=(
            "Lire le mix E1 et le rapprocher du doc. 7 (charbon). Lire l'indicateur de stress hydrique "
            "(WRI Aqueduct) et le rapprocher du doc. 8. Ouvrir le dossier E3."
        ),
        terms="Je définis : pôle numérique ; atterrissement de câbles ; mix électrique ; stress hydrique.",
        plan_part1=(
            "I. Un pôle numérique aménagé : politique publique, câbles, parcs de centres de données, "
            "croissance des capacités. (doc. 1, 4, 5)"
        ),
        plan_part2=(
            "II. Un coût énergétique et hydrique : consommation d'électricité, centrales à charbon, "
            "eau. (doc. 6, 7, 8)"
        ),
        opening="Comparer avec un pôle asiatique plus contraint (cas 8) ou plus vaste (cas 10).",
    ),
    "singapour": _make_guideline(
        question=(
            "Comment un territoire exigu comme Singapour aménage-t-il l'accueil des centres de données, "
            "et que révèle son mix électrique sur leur empreinte ?"
        ),
        delambre_activity=(
            "Lire la barre de mix E1 et la comparer au tableau du doc. 5. Le palier E3 est verrouillé : "
            "lire la fiche « E3 non disponible : pourquoi » et formuler une hypothèse sur la raison."
        ),
        terms="Je définis : territoire exigu ; moratoire ; mix électrique ; efficacité hydrique.",
        plan_part1=(
            "I. Un aménagement contraint par le foncier : appels à candidatures, moratoire, "
            "feuille de route, parc de Jurong Island. (doc. 1, 3, 4, 7)"
        ),
        plan_part2=(
            "II. Une empreinte révélée par le mix : part du gaz naturel et consommation d'eau "
            "par MWh. (doc. 5, 6)"
        ),
        opening="Comparer avec un territoire à mix très différent (cas 6, France).",
    ),
    "sydney": _make_guideline(
        question=(
            "Comment les centres de données se concentrent-ils dans l'ouest de Sydney "
            "(Eastern Creek, Marsden Park) et quelles pressions spatiales en résultent "
            "sur l'eau et l'électricité ?"
        ),
        delambre_activity=(
            "Localiser Eastern Creek et Marsden Park sur la carte E2. Comparer les puissances des dossiers "
            "(612 et 504 MW) à la puissance E2. Lire le mix E1 et le stress hydrique. Ouvrir le dossier E3."
        ),
        terms="Je définis : concentration spatiale ; projet d'importance étatique ; poste électrique ; eau recyclée.",
        plan_part1=(
            "I. Une concentration dans l'ouest de Sydney : sites approuvés, grands projets, "
            "concentration locale. (doc. 1, 2, 7, 8)"
        ),
        plan_part2=(
            "II. Des pressions sur l'eau et l'électricité : eau recyclée, prévisions de demande, "
            "cadre politique et rapport parlementaire. (doc. 3, 4, 5, 6)"
        ),
        opening="Comparer avec un pôle où la planification est plus stricte (cas 3 ou 8).",
    ),
    "chine_nord": _make_guideline(
        question=(
            "Comment la Chine du Nord organise-t-elle ses grands pôles de centres de données, "
            "et que peut-on établir de leurs consommations d'énergie et d'eau malgré des données limitées ?"
        ),
        delambre_activity=(
            "Lire la mention « zone estimée, fiabilité réduite ». Lire la fiche « E3 non disponible » "
            "et le badge « non déterminable ». Lire le chantier Chine (modèle Qwen sur plusieurs régions)."
        ),
        terms="Je définis : pôle régional ; consommation d'électricité ; zone estimée ; données non déterminables.",
        plan_part1=(
            "I. Une organisation en grands pôles : localisation, rôle de Zhangjiakou, "
            "place de la Chine dans le monde. (doc. 5, 6 et documents de cadrage de la liasse)"
        ),
        plan_part2=(
            "II. Des consommations connues et inconnues : ce que les sources établissent, "
            "ce qu'elles ne permettent pas d'établir. (doc. 5, 6 et documents de la liasse sur l'énergie et l'eau)"
        ),
        opening="Comparer avec une zone où les données sont mesurées (cas 3, Irlande).",
    ),
}
