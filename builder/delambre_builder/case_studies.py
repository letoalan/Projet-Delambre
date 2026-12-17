"""Générateur des 10 études de cas (80 documents) avec conversion en système métrique."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from delambre_builder.case_studies_guidelines import CASE_STUDY_GUIDELINES

CASE_STUDIES_PART1: list[dict[str, Any]] = [
    {
        "number": 1,
        "zone_id": "ashburn",
        "title": "Les centres de données : Ashburn / Northern Virginia (États-Unis)",
        "subtitle": "ÉTUDE DE CAS 1 · GÉOGRAPHIE, SECONDE · THÈME 1 — SOCIÉTÉS ET ENVIRONNEMENTS : DES ÉQUILIBRES FRAGILES",
        "default_zoom": 10.5,
        "coordinates": [-77.47441, 39.02978],
        "documents": [
            {
                "num": 1,
                "title": "Carte interactive",
                "scale": "E1–E2",
                "actor": "Position d'association",
                "note": "Légende de référence PEC : centres de données existants et en projet dans le nord de la Virginie (échelle régionale ~32 km).",
                "paragraphs": [
                    "Le Commonwealth abrite déjà le plus grand marché de centres de données au monde et celui qui connaît la croissance la plus rapide. Il accueille près de 50 % de toutes les installations des États-Unis et, selon certaines estimations, rend possible jusqu’à 70 % de l’activité Internet mondiale. À la date de publication de ce document, Loudoun compte plus de 2,51 millions de m² d’espace de centres de données, et Prince William en revendique plus de 465 000 m². […] Cependant, des centaines de milliers de m² supplémentaires de centres de données sont soit en construction, soit approuvés pour être construits dans ces deux comtés. Les deux plus grands campus de centres de données jamais envisagés, totalisant 2,04 millions de m² d’espace de centres de données, sont proposés dans le cadre du projet Prince William Digital Gateway, dans une partie rurale du comté de Prince William, à côté du parc national du champ de bataille de Manassas. De grands complexes de centres de données sont également proposés dans les comtés de King George, Stafford, Spotsylvania, Caroline, Culpeper, Orange, Mecklenburg et Surry."
                ],
                "source": "The Piedmont Environmental Council (PEC). « Existing and Proposed Data Centers – A Web Map » [Centres de données existants et proposés – Une carte en ligne]. 30 novembre 2023. Disponible sur : https://www.pecva.org/region/culpeper/existing-and-proposed-data-centers-a-web-map/ (consulté le 17 décembre 2026). Extrait traduit de l'anglais (unités converties en système métrique)."
            },
            {
                "num": 2,
                "title": "Rapport d'audit parlementaire",
                "scale": "E1",
                "actor": "Produit par une institution",
                "paragraphs": [
                    "Les centres de données sont des installations spécialisées qui gèrent, traitent et partagent de grandes quantités de données. Ils permettent les services numériques auxquels les gens ont recours au quotidien, notamment les sites web, les applications électroniques et les plateformes infonuagiques, comme le courrier électronique et le streaming de médias. La Virginie du Nord est le plus grand marché de centres de données au monde : elle représente 13 pour cent de la capacité opérationnelle déclarée de l’ensemble des centres de données dans le monde et 25 pour cent de la capacité des Amériques.",
                    "Plusieurs facteurs ont contribué à la prééminence de la Virginie du Nord sur ce marché, notamment un solide réseau de fibre optique, une offre d’énergie fiable et bon marché, des terrains disponibles, la proximité de grands clients nationaux et la création d’un allègement fiscal de l’État pour les centres de données. Le secteur des centres de données connaît une croissance rapide en Virginie, à la fois sur les marchés établis et sur les nouveaux marchés. Une croissance importante du marché est attendue dans les comtés situés en dehors de la Virginie du Nord et le long du corridor de l’I-95, jusqu’au centre de la Virginie."
                ],
                "source": "Joint Legislative Audit and Review Commission (JLARC). « Data Centers in Virginia » [Centres de données en Virginie]. s. d. Disponible sur : https://jlarc.virginia.gov/landing-2024-data-centers-in-virginia.asp (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 3,
                "title": "Page institutionnelle sur l'eau",
                "scale": "E2",
                "actor": "Produit par l'autorité locale",
                "paragraphs": [
                    "Les centres de données qui s’appuient sur des systèmes de refroidissement à eau peuvent souvent utiliser des eaux usées recyclées ayant subi un traitement primaire. En 2010, Loudoun Water a investi dans un système de recyclage des eaux usées pour plusieurs centres de données de première génération, afin de contribuer à réduire la pression sur l’approvisionnement local en eau. Selon Loudoun Water, le système a fourni plus de 2,84 milliards de litres d’eau recyclée à environ 40 clients en 2025, compensant directement une éventuelle utilisation d’eau potable. En moyenne, les centres de données de Loudoun représentent 9 % de la consommation totale d’eau potable. […] Avant qu’un nouveau centre de données soit proposé ou construit, le promoteur prend généralement contact avec les autorités locales chargées de l’eau et des eaux usées afin d’évaluer la disponibilité des ressources en eau et de déterminer la meilleure marche à suivre pour son installation. Grâce à la procédure de dérogation spéciale établie par le Board of Supervisors en mars 2025, les élus et les membres du public de Loudoun ont désormais une meilleure visibilité sur les effets potentiels des centres de données nouvellement proposés sur les ressources en eau."
                ],
                "source": "Loudoun County Government. « Data Centers: Water Considerations » [Centres de données : considérations relatives à l’eau]. s. d. Disponible sur : https://www.loudoun.gov/6402/Water-Considerations (consulté le 17 décembre 2026). Extrait traduit de l'anglais (unités converties en système métrique)."
            },
            {
                "num": 4,
                "title": "Tableau de bord statistique",
                "scale": "E2",
                "actor": "Produit par l'autorité locale",
                "paragraphs": [
                    "La superficie brute moyenne d’un centre de données existant est d’environ 21 700 m², même si les permis récents délivrés depuis 2023 montrent que la superficie moyenne des nouveaux bâtiments de centres de données est désormais plus proche de 31 500 m². […] Plus de 17 000 emplois directs et indirects liés aux centres de données ont été créés. Les centres de données offrent une variété d’emplois opérationnels permanents et ont un effet d’entraînement important, avec un grand nombre de personnes employées dans les métiers spécialisés, la technologie, les services professionnels et la sécurité. […] Au cours de l’exercice fiscal 2026, les centres de données ont généré 1,2 milliard de dollars de recettes fiscales sur les biens immobiliers et personnels, soit 39 % du budget global du comté. Le budget adopté pour l’exercice fiscal 2027 prévoit des recettes des centres de données de 1,3 milliard de dollars, soit 40 % du budget total."
                ],
                "source": "Loudoun County, Virginia. « Data Centers: Data Center Dashboard » [Centres de données : tableau de bord des centres de données]. s. d. Disponible sur : https://www.loudoun.gov/6439/Data-Center-Dashboard (consulté le 17 décembre 2026). Extrait traduit de l'anglais (unités converties en système métrique)."
            },
            {
                "num": 5,
                "title": "Plan de ressources de l'énergéticien",
                "scale": "E1",
                "actor": "Déclaré par l'opérateur",
                "paragraphs": [
                    "En outre, la croissance des centres de données au sein de DOM LSE est corroborée par des contrats existants avec des clients ayant pris des engagements financiers contraignants. Les contrats que Dominion Energy détient actuellement étayent les prévisions de charge jusqu’en 2032, voire au-delà. Ces clients ne sont donc pas simplement un chiffre dans une projection : ils comptent sur nous pour leur fournir un service fiable. […] Les projets liés aux centres de données sont identifiés par un « Y » dans la colonne Data Center et comprennent les projets (1) lancés à la suite d’une demande de point de livraison (« DP ») indiquant spécifiquement que le raccordement concernait une nouvelle charge de centre de données ou (2) visant à résoudre les « préjudices » associés au raccordement de nouveaux DP de centres de données, tels qu’ils ont été identifiés dans le cadre de l’analyse « Do No Harm » (« DNH ») de PJM et des propriétaires de réseaux de transport."
                ],
                "source": "Virginia Electric and Power Company (Dominion Energy). « SCC Directed 2024 IRP Supplement » [Supplément au plan intégré des ressources 2024 ordonné par la SCC]. 15 novembre 2024. Disponible sur : https://www.scc.virginia.gov/docketsearch/DOCS/82l101!.PDF (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 6,
                "title": "Images satellite commentées (presse)",
                "scale": "E0–E1",
                "actor": "Rapporté par la presse",
                "paragraphs": [
                    "Les centres de données actuellement en activité se trouvent généralement dans des zones métropolitaines et urbaines relativement aisées, a déclaré David Adams, professeur associé à California State University at Fullerton, qui étudie les infrastructures publiques. Cela s’explique probablement par le fait que, pour construire ces installations, les entreprises recherchent des endroits bénéficiant d’une alimentation électrique fiable et d’un accès Internet rapide.",
                    "Mais les centres de données actuellement construits pour alimenter l’IA nécessitent beaucoup plus d’électricité en raison des puissantes puces qu’ils abritent. Cela pousse les constructions vers les zones rurales, où les coûts sont moins élevés, mais qui restent proches des lignes de fibre optique, a-t-il déclaré.",
                    "Comme les centres de données mettent à rude épreuve la capacité du réseau électrique, certains sont également construits avec leur propre production d’électricité, en partie pour atténuer les critiques locales selon lesquelles ces opérations font augmenter le coût de l’électricité pour les consommateurs. Cela peut nécessiter des sites de centres de données plus étendus."
                ],
                "source": "Kevin Schaul — The Washington Post. « Satellite images show the scale of America’s data center build-out ». 28 septembre 2026. Disponible sur : https://www.washingtonpost.com/technology/interactive/2026/09/28/satellite-images-show-scale-americas-data-center-build-out/ (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 7,
                "title": "Document d'urbanisme (zonage)",
                "scale": "E2–E3",
                "actor": "Décidé par l'autorité",
                "paragraphs": [
                    "Le comté de Loudoun prend des mesures pour mieux encadrer le développement futur des centres de données, de manière à concilier les besoins de l’industrie et ceux des habitants grâce à une utilisation appropriée des terres. À Loudoun, les centres de données ne sont implantés que dans des zones qui ont été classées pour des usages de bureaux et industriels. Les districts de zonage du comté situés dans la zone de politique rurale, qui couvre environ les deux tiers du territoire du comté, n’ont pas autorisé et n’autorisent pas le développement de centres de données. […] Les amendements font des centres de données un usage conditionnel qui nécessite désormais une demande d’exception spéciale approuvée par le Conseil des superviseurs."
                ],
                "source": "Loudoun County, Virginia. « Data Centers: Land Use Considerations » [Centres de données : considérations relatives à l’utilisation des terres]. s. d. Disponible sur : https://www.loudoun.gov/6410/Land-Use-Considerations (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 8,
                "title": "Récit cartographique militant",
                "scale": "E1",
                "actor": "Position d'association",
                "paragraphs": [
                    "Répondre à cette demande implique de construire de nouvelles centrales électriques, des sous-stations et des lignes de transport à haute tension. Des centaines de kilomètres de corridors de transport proposés pourraient traverser des exploitations agricoles, des terres protégées, des quartiers historiques et des quartiers qui n’utiliseront jamais un kilowatt de l’électricité que ces lignes sont construites pour transporter. […] La construction de ces corridors oblige les services publics (souvent Dominion en Virginie) à acquérir des droits de passage sur des propriétés privées. Si aucun accord volontaire ne peut être conclu, un service public peut chercher à recourir à l’expropriation, c’est-à-dire acquérir une servitude sur la propriété de quelqu’un sans le consentement du propriétaire, sous réserve des exigences légales et d’une indemnisation. À Ashburn, une propriétaire nommée Vicky Hu pourrait perdre un tiers de sa propriété au profit d’un pylône de transport de 56 m (plus haut que la Statue de la Liberté) dans le cadre de la ligne « Golden to Mars » proposée par Dominion."
                ],
                "source": "Abena Sekum Appiah-Ofori et Alondra Cobian, Piedmont Environmental Council (PEC). « Pause to Plan: Why Virginia Needs a Data Center Moratorium ». 24 juillet 2026. Disponible sur : https://storymaps.arcgis.com/stories/2ca49b7aee68490f819064475c88ed10 (consulté le 17 décembre 2026). Extrait traduit de l'anglais (unités converties en système métrique)."
            }
        ]
    },
    {
        "number": 2,
        "zone_id": "dallas",
        "title": "Les centres de données : Dallas–Fort Worth, réseau ERCOT (États-Unis)",
        "subtitle": "ÉTUDE DE CAS 2 · GÉOGRAPHIE, SECONDE · THÈME 1 — SOCIÉTÉS ET ENVIRONNEMENTS : DES ÉQUILIBRES FRAGILES",
        "default_zoom": 9.8,
        "coordinates": [-96.82037, 32.80025],
        "documents": [
            {
                "num": 1,
                "title": "Carte et outil de recherche (presse)",
                "scale": "E1",
                "actor": "Rapporté par la presse",
                "note": "Repères Texas Tribune : 660 centres de données au Texas (360 en service, 300 en projet), répartis entre urbain (299), banlieue (152), périurbain éloigné (101) et rural (108).",
                "paragraphs": [
                    "Selon les recherches du Texas Tribune, il y a au moins 660 centres de données en activité ou prévus à travers le Texas, et de nouveaux apparaissent chaque mois. […] En août, près de 2 000 projets attendaient d’être raccordés au réseau électrique, et environ 90 % d’entre eux sont des centres de données. Cependant, certains de ces projets de centres de données sont spéculatifs. Cela indique néanmoins fortement que notre décompte est inférieur à la réalité. […] Alors que des centres de données apparaissent partout au Texas, il peut encore être difficile de trouver des informations de base. Cela inclut les lieux où ils seront implantés et la quantité d’électricité et d’eau qu’ils utiliseront."
                ],
                "source": "Chris Essig et Apurva Mahajan, The Texas Tribune. « Find data centers near you in Texas with our search tools ». 2 septembre 2026. Disponible sur : https://www.texastribune.org/2026/09/02/texas-data-center-information-lookups/ (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 2,
                "title": "Rapport de recherche sur l'eau",
                "scale": "E1",
                "actor": "Produit par la recherche",
                "paragraphs": [
                    "Le Texas devient rapidement un haut lieu national des centres de données, les infrastructures physiques qui sous-tendent l’intelligence artificielle, l’informatique en nuage et l’économie numérique moderne. Leur demande en énergie est déjà largement évoquée, et certaines solutions gagnent du terrain ; cependant, les conséquences imprévues de ces centres de données sur les précieuses ressources en eau du Texas n’ont pas encore été pleinement étudiées ni comprises. […] Ce livre blanc propose une feuille de route pour transformer ce défi en occasion, en formulant des recommandations pratiques, comme exiger des centres de données qu’ils rendent compte de manière transparente de leur consommation d’eau et d’électricité, encourager l’utilisation sur place de technologies sobres en eau et intégrer des prévisions prospectives au Plan de l’eau de l’État. Ces mesures permettront au Texas d’accueillir la croissance de l’économie numérique sans compromettre la fiabilité et l’abordabilité des ressources pour ses habitants."
                ],
                "source": "Margaret Cook, PhD — Houston Advanced Research Center (HARC). « Thirsty Data and the Lone Star State: The Impact of Data Center Growth on Texas’ Water Supply ». 21 janvier 2026. Disponible sur : https://harcresearch.org/research/thirsty-data-and-the-lone-star-state-the-impact-of-data-center-growth-on-texas-water-supply/ (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 3,
                "title": "Étude de marché immobilier",
                "scale": "E2",
                "actor": "Déclaré par un acteur du marché",
                "paragraphs": [
                    "Les prix des terrains alimentés en électricité continuent d’augmenter dans toute la région métropolitaine de Dallas-Fort Worth. Le système de traitement par lots de Dallas devrait aider à résorber l’arriéré de la file d’attente des demandes de raccordement, en créant une voie d’accès à l’électricité plus organisée et plus prévisible pour les projets de centres de données dans tout l’État. Les projets qui produisent leur électricité sur place gagnent en acceptation en raison de l’allongement des délais d’accès à l’électricité du réseau. La demande de sites d’une capacité inférieure à 75 MW a augmenté, sous l’effet des restrictions visant les fortes charges électriques. […] Plusieurs grands projets nouveaux sont en cours de développement dans la région de Fort Worth, en dehors du rayon de 48 km d’Infomart. En raison des coûts élevés nécessaires pour obtenir une place dans la file d’attente des raccordements des services publics, de nouveaux investisseurs en fonds propres financent les dépôts de raccordement."
                ],
                "source": "CBRE Research / CBRE Data Center Solutions. « Dallas-Ft. Worth Data Center Market ». 1er semestre 2026. Disponible sur : https://www.cbre.com.mx/en/insights/books/north-america-data-center-trends-h1-2026/dallas-ft-worth-data-center-market (consulté le 17 décembre 2026). Extrait traduit de l'anglais (unités converties en système métrique)."
            },
            {
                "num": 4,
                "title": "Statistiques et graphiques",
                "scale": "E1",
                "actor": "Produit par une institution",
                "paragraphs": [
                    "Au cours des neuf premiers mois de 2025, la demande d’électricité dans l’ERCOT, qui gère environ 90 % de la charge de l’État, a atteint un niveau record par rapport à la même période des années précédentes. Au cours de ces mêmes mois, l’ERCOT a connu la plus forte croissance de la demande d’électricité parmi les réseaux électriques américains entre 2024 et 2025. De janvier à septembre 2025, la demande d’électricité dans l’ERCOT a augmenté de 5 % par rapport à la même période en 2024, pour atteindre 372 térawattheures (TWh), soit 23 % de plus que pendant les mêmes mois de 2021. Depuis 2023, l’éolien et le solaire, en particulier le solaire à grande échelle, sont les sources d’électricité qui progressent le plus rapidement dans l’ERCOT et répondent de plus en plus à la hausse de la demande."
                ],
                "source": "U.S. Energy Information Administration (EIA). « ERCOT increasingly meets rising demand with solar, wind, and batteries ». 24 octobre 2025. Disponible sur : https://www.eia.gov/todayinenergy/detail.php?id=66464 (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 5,
                "title": "Reportage de télévision locale",
                "scale": "E3",
                "actor": "Rapporté par la presse",
                "paragraphs": [
                    "À Red Oak, les habitants continuent de s’opposer aux projets de nouveaux centres de données, disant se sentir exclus des décisions qui pourraient changer considérablement leur communauté. Une manifestation est prévue mardi devant une réunion conjointe du conseil municipal de Red Oak et de la commission de zonage de la ville. Le groupe Red Oak Say No More Data Center affirme que les responsables discuteront du reclassement de terrains supplémentaires pour des centres de données. […] En mai, la ville a approuvé le reclassement de plus de 324 hectares pour un autre grand projet. Une plainte déposée en septembre accuse la ville de ne pas avoir correctement informé les habitants ni installé une signalisation appropriée.",
                    "« Notre principal problème avec la ville de Red Oak, c’est qu’elle a été totalement opaque », a déclaré Cindi Stephenson, du groupe Red Oak Say No More Data Center."
                ],
                "source": "Jala Washington, NBC 5 Dallas-Fort Worth (NBC Universal). « Red Oak residents push back against plans for more data centers ». 17 novembre 2026. Disponible sur : https://www.nbcdfw.com/news/local/red-oak-residents-push-back-against-plans-for-more-data-centers/4107459/ (consulté le 17 décembre 2026). Extrait traduit de l'anglais (unités converties en système métrique)."
            },
            {
                "num": 6,
                "title": "Texte de loi",
                "scale": "E1",
                "actor": "Décidé par l'autorité",
                "paragraphs": [
                    "Les normes ne doivent s’appliquer qu’aux clients demandant un nouveau raccordement ou l’extension d’un raccordement, lorsque la charge totale sur un même site dépasserait un seuil de demande fixé par la commission en fonction de la taille des charges ayant un impact significatif sur les besoins du réseau de transport d’électricité dans la région électrique ERCOT. La commission doit fixer un seuil de demande de 75 mégawatts, sauf si elle détermine qu’un seuil inférieur est nécessaire pour atteindre les objectifs décrits au paragraphe (b). […] Les normes doivent prévoir une méthode permettant à un client dont la charge est élevée, soumis au paragraphe (c), de démontrer qu’il maîtrise le site prévu pour la charge, par un droit de propriété, un bail ou un autre droit juridique acceptable pour la commission."
                ],
                "source": "Législature du Texas. « 89(R) SB 6 - Enrolled version - Bill Text ». s. d. Disponible sur : https://capitol.texas.gov/tlodocs/89R/billtext/html/SB00006F.htm (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 7,
                "title": "Article de presse spécialisée",
                "scale": "E3",
                "actor": "Rapporté par la presse",
                "paragraphs": [
                    "Equinix prévoit d’agrandir l’emblématique bâtiment Infomart à Dallas, au Texas. L’agrandissement de 180 millions de dollars fait suite à une extension réalisée en 2020 pour 142 millions de dollars, deux ans après qu’Equinix a acquis le bâtiment situé au 1990 N. Stemmons Freeway pour 800 millions de dollars. […] Selon The Dallas Morning News, le nouvel agrandissement ajoutera plus de 19 600 m² et comprendra un immeuble de bureaux de quatre étages et un centre de données de quatre étages, d’après les documents de planification déposés auprès de l’État.",
                    "L’Infomart a été construit à l’origine pour accueillir un salon professionnel permanent destiné aux fournisseurs de technologies de l’information. Son architecture s’inspirait du Crystal Palace, une immense structure de verre et d’acier qui remplissait une fonction similaire dans la Grande-Bretagne victorienne."
                ],
                "source": "Sebastian Moss — Data Centre Dynamics (DCD). « Equinix plans $180m expansion to Dallas Infomart data center ». 31 mars 2023. Disponible sur : https://www.datacenterdynamics.com/en/news/equinix-plans-180m-expansion-to-dallas-infomart-data-center/ (consulté le 17 décembre 2026). Extrait traduit de l'anglais (unités converties en système métrique)."
            },
            {
                "num": 8,
                "title": "Présentation du gestionnaire de réseau",
                "scale": "E1",
                "actor": "Produit par le gestionnaire de réseau",
                "paragraphs": [
                    "ERCOT suit environ 410 GW de grandes charges en attente de raccordement, dont ~87 % sont des centres de données. […] Le processus de concertation des parties prenantes est en cours en vue de passer à un processus par lots pour le raccordement fiable des grandes charges. […] Après 2026, seules les grandes charges ayant signé un accord de raccordement qui satisfait aux exigences du projet 58481 de la PUC seront incluses dans les prévisions de grandes charges. Ces exigences seront intégrées aux futures demandes de révision.",
                    "— Établit des critères alternatifs de filtrage pour inclure les grandes charges dans les prévisions de grandes charges de 2026, utilisées dans les évaluations de planification jusqu’à ce que de nouveaux scénarios soient élaborés en 2027 selon les nouveaux critères réglementaires."
                ],
                "source": "ERCOT (présenté par Pablo Vegas, président-directeur général). « ERCOT Update — Senate Committee on Business & Commerce, April 1, 2026 ». 1er avril 2026. Disponible sur : https://www.ercot.com/files/docs/2026/04/01/ERCOT_LargeLoad_Update_April2026_B-C_-Hearing.pdf (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            }
        ]
    },
    {
        "number": 3,
        "zone_id": "dublin",
        "title": "Les centres de données : Dublin / Naas (Irlande)",
        "subtitle": "ÉTUDE DE CAS 3 · GÉOGRAPHIE, SECONDE · THÈME 1 — SOCIÉTÉS ET ENVIRONNEMENTS : DES ÉQUILIBRES FRAGILES",
        "default_zoom": 10.5,
        "coordinates": [-6.45174, 53.32132],
        "documents": [
            {
                "num": 1,
                "title": "Statistique officielle",
                "scale": "E1",
                "actor": "Produit par une institution",
                "table": {
                    "caption": "Consommation d’électricité mesurée, 2015-2025 (GWh et part du total en %)",
                    "rows": [
                        ["Consommation des centres de données en 2015", "1 240 GWh"],
                        ["Consommation des centres de données en 2025", "7 663 GWh"],
                        ["Hausse de la consommation des centres de données entre 2024 et 2025", "10 %"],
                        ["Part des centres de données dans la consommation totale en 2015", "5 %"],
                        ["Part des centres de données dans la consommation totale en 2025", "23 %"],
                        ["Consommation totale mesurée en 2025", "32 986 GWh"],
                        ["Consommation des centres de données au quatrième trimestre 2025", "1 991 GWh"]
                    ]
                },
                "paragraphs": [],
                "source": "Central Statistics Office (CSO) Ireland. « Data Centres Metered Electricity Consumption 2025 – Key Findings ». 7 juillet 2025. Disponible sur : https://www.cso.ie/en/releasesandpublications/ep/p-dcmec/datacentresmeteredelectricityconsumption2025/keyfindings/ (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 2,
                "title": "Décision du régulateur",
                "scale": "E1",
                "actor": "Décidé par l'autorité",
                "paragraphs": [
                    "Avec la demande actuellement contractualisée, EirGrid prévoit que le secteur des centres de données continuera de croître dans les années à venir, la demande d’électricité des centres de données devant passer de 9,4 TWh en 2025 à 14,6 TWh en 2034. Cela représente un doublement de la demande d’électricité des centres de données par rapport aux chiffres de 2023. Cette hausse de la demande fera passer la consommation d’électricité des centres de données de 22 % de la demande nationale d’électricité en 2024 à 31 % en 2034. […] La nouvelle politique a pour objectif de définir une voie permettant aux centres de données de se raccorder au système électrique, en tenant compte des contraintes actuelles du réseau et du rythme de mise à disposition de nouvelles capacités de réseau ; de la sécurité d’approvisionnement et de l’adéquation des moyens de production ; ainsi que des objectifs nationaux en matière d’énergies renouvelables. La nouvelle politique apporte davantage de clarté aux personnes qui envisagent d’investir dans de nouvelles infrastructures numériques."
                ],
                "source": "Commission for Regulation of Utilities (CRU). « The CRU Publishes its Decision on New Electricity Connection Policy for Data Centres ». 12 décembre 2025. Disponible sur : https://www.cru.ie/about-us/news/the-cru-publishes-its-decision-on-new-electricity-connection-policy-for-data-centres/ (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 3,
                "title": "Registre de décisions d'urbanisme",
                "scale": "E3",
                "actor": "Décidé par l'autorité",
                "paragraphs": [
                    "Modifié à la suite d’informations complémentaires significatives, comprenant un addendum au rapport d’évaluation de l’impact sur l’environnement et une déclaration d’incidence Natura, des modifications du bâtiment de centre de données n° 4, qui réduisent la superficie du hall informatique associé de 24 756 m² à 13 683 m², la superficie de la zone extérieure des équipements à 6 065 m² et la superficie des panneaux solaires à 1 800 m², la mise en place de 17 turbines à gaz à cycle combiné en remplacement de 26 turbines à gaz à cycle ouvert et tous les travaux associés, notamment les réseaux, les emprises et les unités de stockage d’eau, de légères modifications de l’emplacement des emprises de stockage de carburant et des réservoirs sprinklers proposés, de légères modifications de la piste cyclable, du trottoir et de l’arrêt de bus proposés sur la R409, la mise en place de passages pour mammifères dans les clôtures, ainsi que tous les travaux annexes d’aménagement du site à Townlands of Halverstown, Jigginstown and Newhall, Naas, County Kildare."
                ],
                "source": "Kildare County Council. « Decisions on planning applications accompanied by an Environmental Impact Assessment Report (EIAR) ». 20 août 2025. Disponible sur : https://kildarecoco.ie/AllServices/Planning/PlanningApplicationsandPermission/DecisionsonPlanningApplicationswithEIAR/Decisions%20on%20planning%20applications%20accompanied%20by%20an%20Environmental%20Impact%20Assessment%20Report%20(EIAR).pdf (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 4,
                "title": "Note du gestionnaire de réseau",
                "scale": "E1–E2",
                "actor": "Produit par le gestionnaire de réseau",
                "paragraphs": [
                    "L’Irlande compte 2 GW de centres de données sous contrat, principalement situés dans la région du Grand Dublin. Cela représentera près d’un tiers de la demande totale en Irlande une fois que tous les centres de données sous contrat seront raccordés et utiliseront la totalité de leur demande contractuelle. […] À la demande de la CRU, EirGrid a récemment réalisé une étude de marché qui a révélé un intérêt persistant pour le développement de 6 GW supplémentaires de demande des centres de données en Irlande. Si tout cet intérêt potentiel se concrétisait dans le système électrique irlandais actuel, il doublerait la pointe actuelle du système. En plus des renforcements déjà prévus, le système électrique irlandais nécessitera une approche stratégique et planifiée afin de répondre à la croissance future de la demande, notamment grâce au développement coordonné du réseau 400 kV et 220 kV."
                ],
                "source": "EirGrid. « Data Centre Constrained Area Overview ». 20 mai 2026. Disponible sur : https://www.eirgrid.ie/sites/default/files/publications/Data-Centre-Constrained-Area-Overview-May-2026.pdf (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 5,
                "title": "Étude d'impact, résumé non technique",
                "scale": "E3",
                "actor": "Déclaré par le promoteur",
                "paragraphs": [
                    "Le site du Projet est l’un des deux sites zonés pour le développement d’un centre de données dans le cadre du plan local de Naas 2021 – 2027. Pour ces sites, le plan local indique qu’un zonage spécifique pour le développement de centres de données a été appliqué à deux sites considérés comme adaptés à un développement nécessitant de vastes superficies ; ces zonages sont Caragh Road South (zonage P(2)) et Jigginstown (zonage P(1)). Les sites non zonés pour le développement de centres de données dans le plan local n’ont pas été pris en considération ni évalués par le demandeur, car ils auraient été jugés moins favorables au regard de la politique du plan. Le zonage P1 a été choisi pour le Projet en raison de plusieurs facteurs, notamment l’accès, les utilisations et zonages des terrains adjacents, la proximité des infrastructures de services et la relative facilité de raccordement au réseau existant de 110 kV."
                ],
                "source": "RPS Group Limited, préparé pour Herbata Limited. « Herbata Data Centre, Naas — EIAR Non-Technical Summary ». 1er juin 2024. Disponible sur : https://www.pleanala.ie/publicaccess/EIAR-NIS/323677/323677%20-%20eiar%20-%20non%20technical%20summary.pdf (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 6,
                "title": "Article de presse locale",
                "scale": "E3",
                "actor": "Rapporté par la presse",
                "paragraphs": [
                    "Cette décision, qui a donné le feu vert à six bâtiments de deux étages, a fait l’objet d’un recours devant An Coimisiún Pleanála, l’organisme chargé des appels en matière d’urbanisme, anciennement connu sous le nom d’An Bord Pleanála, de la part de ses opposants ainsi que du promoteur, mécontent de certaines conditions d’urbanisme. […] Elle a également déclaré que le projet Herbata nécessitera suffisamment d’électricité pour alimenter 360 000 foyers. […] Le Dr McGoff a déclaré que les centres sont « extrêmement gourmands en eau » et que l’eau est nécessaire au refroidissement, faute de quoi ils ne fonctionneront pas. Elle a également affirmé que « nous n’obtenons pas de chiffres précis concernant l’utilisation de l’eau », ajoutant que le refroidissement à l’eau sera nécessaire pendant les mois d’été, lorsque les températures atteignent 25 degrés."
                ],
                "source": "Paul O'Meara — Leinster Leader. « Angry scenes as hundreds protest over Kildare data centre plans ». 4 septembre 2026. Disponible sur : https://www.leinsterleader.ie/news/naas/angry-scenes-as-hundreds-protest-over-kildare-data-centre-plans-8960397 (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 7,
                "title": "Enquête journalistique sur l'eau",
                "scale": "E2",
                "actor": "Rapporté par la presse",
                "paragraphs": [
                    "Mais la grande majorité de cette quantité peut être attribuée à seulement deux campus de centres de données : le campus de Meta à Clonee, dans le comté de Meath, et celui d’Equinix à Dublin. L’an dernier, ces deux campus ont utilisé ensemble plus de 954 millions de litres d’eau : 556 millions de litres pour le campus de Meta et 398 millions de litres pour celui d’Equinix.",
                    "Equinix a également utilisé plus d’un million de litres d’eau recyclée au cours de l’année.",
                    "Les 44 millions de litres restants provenaient de campus de centres de données exploités par Amazon, Google et Microsoft. […] La grande majorité de ces centres de données se trouvent dans la région du Grand Dublin ; seuls le campus de Meta et un centre de données d’Amazon, à Drogheda, à la frontière entre Meath et Louth, sont situés en dehors de la capitale."
                ],
                "source": "The Journal Investigates. « Data centres used almost one billion litres of water last year, but another industry used far more ». 24 juillet 2026. Disponible sur : https://www.thejournal.ie/investigates-data-centre-water-use-7110966-Jul2026/ (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 8,
                "title": "Page de campagne",
                "scale": "E1",
                "actor": "Position d'association",
                "paragraphs": [
                    "Bitpower estime qu’en juin 2026, 107 centres de données sont en exploitation, neuf sont en construction et 43 ont obtenu un permis d’urbanisme, selon (BitPower.ie, 2026). Alimenter les centres de données nécessite une très grande quantité d’électricité. Les centres de données représentent 23 % de toute l’électricité consommée en Irlande, davantage que l’ensemble des ménages urbains. La consommation d’électricité des centres de données a triplé entre 2019 et 2025. Cela exerce une pression sans précédent sur le réseau électrique, l’opérateur du réseau Eirgrid estimant que les centres de données pourraient représenter jusqu’à 27 % de la demande d’électricité de l’Irlande d’ici 2028."
                ],
                "source": "Not Here Not Anywhere. « Data Centres – Not Here Not Anywhere ». s. d. Disponible sur : https://notherenotanywhere.com/campaigns/data-centres/ (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            }
        ]
    },
    {
        "number": 4,
        "zone_id": "londres",
        "title": "Les centres de données : Londres – Slough (Royaume-Uni)",
        "subtitle": "ÉTUDE DE CAS 4 · GÉOGRAPHIE, SECONDE · THÈME 1 — SOCIÉTÉS ET ENVIRONNEMENTS : DES ÉQUILIBRES FRAGILES",
        "default_zoom": 11.2,
        "coordinates": [-0.62745, 51.52262],
        "documents": [
            {
                "num": 1,
                "title": "Décision ministérielle sur recours",
                "scale": "E3",
                "actor": "Décidé par l'autorité",
                "paragraphs": [
                    "Le projet de développement est décrit comme une « demande de permis de construire préliminaire, tous les aspects étant réservés, pour la démolition de la zone industrielle de Court Lane et le réaménagement du site afin d’y implanter un centre de données (classe d’usage B8 (centre de données)) d’une superficie pouvant atteindre 65 000 m² (surface brute extérieure) (à l’exclusion de la zone des générateurs). » […] Pour les raisons exposées aux paragraphes IR232 à IR233, la Secrétaire d’État convient avec l’Inspecteur que la réduction des déplacements de poids lourds, équivalant à une baisse d’environ 98 %, constitue un avantage manifeste du projet faisant l’objet du recours, auquel il convient d’accorder un poids important (IR233). […] Pour les raisons exposées aux paragraphes IR237 à IR239, la Secrétaire d’État convient avec l’Inspecteur que le niveau d’investissement et la création d’emplois ont un poids important (IR237)."
                ],
                "source": "Secrétaire d’État au Logement et à l’Aménagement du territoire (décision prise par Matthew Pennycook MP). « Recovered appeal decision – Court Lane Industrial Estate, Court Lane, Iver, SL0 9HL ». 6 décembre 2024. Disponible sur : https://assets.publishing.service.gov.uk/media/6752d28020bcf083762a6c99/Recovered_appeal_decision_-_Court_Lane_Industrial_Estate_Court_Lane_Iver_SL0_9HL.pdf (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 2,
                "title": "Article de presse",
                "scale": "E2–E3",
                "actor": "Rapporté par la presse",
                "paragraphs": [
                    "Tyler explique : « Slough a été, pendant plus de 100 ans, une zone industrielle, avec de nombreuses usines qui fabriquaient des produits. À mesure que ces industries ont décliné, il y avait beaucoup d’électricité ici, et les centres de données ont besoin de beaucoup d’électricité. Mais nous avons aussi besoin de nombreux réseaux de fibre optique pour relier tous ces centres de données, et de nombreux tracés de fibre au Royaume-Uni passent par Slough ou à proximité. » […] Les centres de données de Slough soutiennent environ 14 000 emplois. […] Les centres de données nécessitent d’énormes quantités d’électricité pour faire fonctionner des milliers de serveurs informatiques jour et nuit.",
                    "Ils ont également besoin de puissants systèmes de refroidissement qui nécessitent de grandes quantités d’eau pour empêcher les équipements de surchauffer, ce qui peut mettre les infrastructures locales sous pression."
                ],
                "source": "Stuart Rust, BBC News. « Why is Slough full of data centres? ». 2 février 2026. Disponible sur : https://www.bbc.co.uk/news/articles/cdx47nzpdd9o (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 3,
                "title": "Article de presse spécialisée",
                "scale": "E2",
                "actor": "Rapporté par la presse",
                "paragraphs": [
                    "L’enquête est lancée alors que Thames Water se prépare à interdire l’utilisation des tuyaux d’arrosage pour jusqu’à 15 millions de clients, en raison de la sécheresse qui s’aggrave. L’enquête porte aussi sur Slough, techniquement juste à l’ouest de Londres, qui accueille la plus forte concentration de centres de données d’Europe. […] Il affirmait qu’un centre de données récemment proposé à Slough avait demandé à utiliser 25 litres par seconde, mais que la compagnie des eaux avait contesté cette demande et était parvenue à la réduire grâce à un stockage d’eau plus important sur le site. […] Mais réduire la consommation d’eau sera difficile pour un secteur qui a d’importants besoins en refroidissement. Utiliser moins d’eau pourrait signifier utiliser davantage d’électricité. Cela pose également problème. En juillet, la Greater London Authority a déclaré que de nouveaux projets de logements dans l’ouest de Londres pourraient être bloqués pendant plus de dix ans, car les centres de données ont accaparé toute la capacité électrique."
                ],
                "source": "Sebastian Moss, Data Centre Dynamics (DCD). « Thames Water launches data center water probe in London & Slough amid drought ». 23 août 2022. Disponible sur : https://www.datacenterdynamics.com/en/news/thames-water-launches-data-center-water-probe-in-london-slough-amid-drought/ (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 4,
                "title": "Document d'urbanisme (zone simplifiée)",
                "scale": "E3",
                "actor": "Décidé par l'autorité",
                "paragraphs": [
                    "La zone de planification simplifiée (SPZ) est un outil spécialisé de politique d’urbanisme qui définit un ensemble de conditions qui, si elles sont remplies, permettent de construire certains types d’aménagements, tels que des centres de données, des entrepôts, des centres de recherche et développement ainsi que des commerces annexes et des activités liées à l’emploi, sans avoir à demander d’autorisations d’urbanisme individuelles. […] En 2024, elle accueillait 350 entreprises qui employaient plus de 15 000 personnes et généraient plus de 49 millions de livres sterling de recettes de taxe professionnelle. […] La zone est couverte par des SPZ successives depuis 30 ans, ce qui permet à SEGRO de réaliser rapidement et avec certitude des surfaces industrielles, des infrastructures et des espaces de loisirs pour les occupants actuels et nouveaux, tout en supprimant pour le conseil la charge administrative liée au traitement des demandes individuelles d’urbanisme."
                ],
                "source": "Slough Borough Council. « Simplified planning zone (SPZ) scheme 2024-2034 – Slough Borough Council ». 12 novembre 2024. Disponible sur : https://www.slough.gov.uk/planning/simplified-planning-zone-spz (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 5,
                "title": "Émission de radio",
                "scale": "E1–E3",
                "actor": "Rapporté par la presse",
                "paragraphs": [
                    "Adrian Goldberg : La docteure Amberley Banerjee est biologiste moléculaire et spécialiste de l’équité en santé. Elle vit à Slough, à environ 32 km à l’ouest de Londres. La ville compte près de 40 centres de données, qui auraient apporté 14 000 emplois. Mais Amberley n’est pas convaincue. Elle est l’une des fondatrices de Slough Against Data Centres. Amberley Banerjee : Quand on parle d’investissement, qu’est-ce que Slough en a tiré ? Nous n’avons pas vu nos impôts locaux baisser ni nos factures d’électricité diminuer. Nous n’avons constaté aucun bénéfice pour notre centre-ville. Et il est préoccupant de constater qu’il y a deux fois plus de centres de données que de cabinets de médecins généralistes à Slough."
                ],
                "source": "BBC Radio 4 — File on 4 Investigates ; présenté par Adrian Goldberg. « Is it time to press pause on AI data centres? ». 3 novembre 2026. Disponible sur : https://www.bbc.co.uk/programmes/m0033r7g (consulté le 17 décembre 2026). Extrait traduit de l'anglais (unités converties en système métrique)."
            },
            {
                "num": 6,
                "title": "Note du promoteur sur l'électricité",
                "scale": "E3",
                "actor": "Déclaré par le promoteur",
                "paragraphs": [
                    "Les exploitants de centres de données ont besoin d’infrastructures électriques très résilientes, ce qui inclut deux alimentations électriques. Cela garantit un fonctionnement continu, même en cas de panne, de maintenance ou d’instabilité du réseau.",
                    "La sécurité totale de l’approvisionnement n’est pas assurée lorsque le site fonctionne uniquement avec le circuit unique d’Iver et un système de stockage par batterie. Tant que les étapes supplémentaires de l’infrastructure de Laleham ne seront pas achevées, l’approvisionnement restera vulnérable aux coupures. Une batterie ne peut fournir qu’une alimentation de courte durée en cas de défaillance du circuit, ce qui ne suffit pas à un centre de données pour maintenir un fonctionnement continu. Nous nous demandons si un exploitant de centre de données serait prêt à occuper le site avant que la résilience complète soit atteinte (prévue pour l’été 2028 à Manor Farm, selon le registre Transmission Entry Capacity (TEC) le plus récent | National Energy System Operator)."
                ],
                "source": "SEGRO — Laura Elias, Associate Director, Planning Development. « ID12 SEGRO note on power in Slough ». 21 octobre 2025. Disponible sur : https://www.slough.gov.uk/downloads/file/5498/id12-segro-note-on-power-in-slough (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 7,
                "title": "Étude de qualité de l'air",
                "scale": "E3",
                "actor": "Déclaré par le promoteur",
                "paragraphs": [
                    "Le projet prévoit l’installation de 47 groupes électrogènes diesel, d’une puissance thermique nominale de 8,1 MWth chacun (soit 382 MWth au total). Les groupes électrogènes seront utilisés uniquement en cas d’urgence pour alimenter le centre de données en cas de défaillance majeure du réseau électrique, ainsi que pour les essais et la maintenance de routine ; ils ne seront pas utilisés pour produire de l’électricité hors situation d’urgence. Chaque groupe électrogène sera testé pendant une durée maximale de 1 heure par mois, soit jusqu’à 564 heures de fonctionnement par an. Les émissions des groupes électrogènes pourraient affecter la qualité de l’air à proximité des logements existants et des récepteurs écologiques voisins."
                ],
                "source": "Logika Group (préparé pour Manor Farm Propco Limited). « Air Quality Assessment — Manor Farm, Slough ». 13 décembre 2024. Disponible sur : https://www.slough.gov.uk/downloads/file/5322/cd-1-29-air-quality-assessment (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 8,
                "title": "Note cartographiée sur le réseau",
                "scale": "E2",
                "actor": "Produit par une institution",
                "note": "Taux d'utilisation de pointe des postes primaires SSEN (ouest de Londres) : de < 70 % à > 100 % (saturation). Slough se situe à la limite ouest de la zone saturée.",
                "paragraphs": [
                    "Récemment, les demandes de nouveaux raccordements électriques ont rapidement afflué dans l’ensemble de l’ouest de Londres, émanant d’exploitants de centres de données qui ont cherché à s’installer à proximité des câbles de fibre optique traversant la région le long du corridor de la M4, puis l’Atlantique. Les centres de données consomment de grandes quantités d’électricité, l’équivalent de villes ou de petites agglomérations, pour alimenter les serveurs et garantir la continuité du service.",
                    "La quantité d’électricité demandée par ces centres de données a créé des contraintes de capacité sur les réseaux de distribution et de transport de la région, absorbant la capacité électrique restante dans la région de l’ouest de Londres de SSEN pour le reste de la décennie.",
                    "La GLA a été informée que les nouveaux demandeurs importants de raccordement au réseau de distribution (au-dessus d’environ 1 MVA), notamment les projets de logements, les locaux commerciaux et les activités industrielles, devront attendre plusieurs années pour obtenir de nouveaux raccordements électriques."
                ],
                "source": "Greater London Authority (GLA), avec SSEN et National Grid (NGET). « West London Electrical Capacity Constraints ». juillet 2022. Disponible sur : https://www.london.gov.uk/media/4975/download (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            }
        ]
    },
    {
        "number": 5,
        "zone_id": "marseille",
        "title": "Les centres de données : Marseille (France)",
        "subtitle": "ÉTUDE DE CAS 5 · GÉOGRAPHIE, SECONDE · THÈME 1 — SOCIÉTÉS ET ENVIRONNEMENTS : DES ÉQUILIBRES FRAGILES",
        "default_zoom": 11.5,
        "coordinates": [5.36687, 43.31596],
        "documents": [
            {
                "num": 1,
                "title": "Carte mondiale des câbles sous-marins",
                "scale": "E0",
                "actor": "Produit par une entreprise",
                "note": "Carte mondiale TeleGeography 2026 : chaque faisceau représente un système de câbles sous-marins reliant les continents via Marseille.",
                "paragraphs": [
                    "Cette nouvelle édition représente 694 systèmes de câbles et 1 893 points d’atterrissement qui sont actuellement en service ou en construction."
                ],
                "source": "TeleGeography (carte) ; sponsor : Telecom Egypt. « Submarine Cable Map 2026 ». 2026. Disponible sur : https://submarine-cable-map-2026.telegeography.com/ (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 2,
                "title": "Carte de presse",
                "scale": "E2",
                "actor": "Rapporté par la presse",
                "paragraphs": [
                    "À Marseille, selon leur source, on recense près d'une quinzaine de data centers (de toutes tailles) déjà opérationnels, dont 4 appartenant au groupe américain Digital Realty (le cinquième est en cours de construction vers le Grand Port Maritime de Marseille). […] En revanche, la consultation publique vient de commencer pour le projet de data center dans le quartier de Saint-Louis (15e arrondissement), au sein de l'ancienne usine à sucre. Elle est en cours jusqu'au 24 novembre 2026. Il s'agirait d'un data center de 17 000 m² porté par le groupe américain Edged Energy. […] Le sociologue Loup Cellard, qui étudie ces sites depuis 2021, rapporte qu'« à emprise au sol équivalente, une boîte de logistique c'est entre 300 et 400 employés, alors qu'un datacenter, ça va être du 15 ou 20 »."
                ],
                "source": "Claire Pain, France 3 Provence-Alpes. « CARTE. Combien de data centers à Marseille ? Déjà construits, en cours ou en projet, voici les données de ce collectif qui les compte ». 2 septembre 2026. Disponible sur : https://france3-regions.franceinfo.fr/provence-alpes-cote-d-azur/bouches-du-rhone/carte-deja-construits-en-cours-ou-en-projet-avez-vous-deja-compte-le-nombre-de-data-center-a-marseille-et-ses-environs-3409451.html (consulté le 17 décembre 2026)."
            },
            {
                "num": 3,
                "title": "Annexe de délibération métropolitaine",
                "scale": "E2",
                "actor": "Décidé par l'autorité",
                "paragraphs": [
                    "Ces datacenters mesurent en moyenne entre 100 et 1 000 m² quand les datacenters hyperscale nécessitent au minimum 10 000 m². On estime que les principaux datacenters implantés sur le territoire métropolitain entre 2013 et 2023 nécessitaient en moyenne 6 350 m², quand ceux actuellement en projet approchent en moyenne 17 000 m², soit un quasi triplement.",
                    "Cela interroge notamment la pertinence du rassemblement (« clusterisation ») de ces infrastructures pour une meilleure maîtrise foncière de leur accueil, une possible mutualisation ainsi que le renforcement de leur effet attractif pour l’aval de la filière.",
                    "Enfin, la question de l’acceptabilité est à souligner. En effet, l’installation de datacenters dans des zones économiques proches d’habitations n’est pas sans conséquence. Plusieurs facteurs sont à prendre en compte, les potentiels conflits d’usage, les rejets de chaleurs, le bruit, la gestion des risques."
                ],
                "source": "Métropole Aix-Marseille-Provence — DGD Développement économique, innovation, attractivité et relations internationales. « Orientations stratégiques territoriales pour un accueil vertueux des datacenters ». 30 juin 2025. Disponible sur : https://deliberations.ampmetropole.fr/documents/metropole/deliberations/2025/06/30/ANNEXE/109679_137785_109679%20Annexe.pdf (consulté le 17 décembre 2026)."
            },
            {
                "num": 4,
                "title": "Avis de l'autorité environnementale",
                "scale": "E3",
                "actor": "Produit par l'autorité environnementale",
                "paragraphs": [
                    "Le projet porté par la société DIGITAL MRS5 prévoit la réalisation d’un centre d’hébergement de données, ou data center, dénommé MRS5, sur une friche industrielle de 10 790 m², en lieu et place d’un ancien silo à sucre des usines Saint-Louis, dans l’enceinte portuaire du grand port maritime de Marseille (GPMM), dans le 2e arrondissement de Marseille, quartier de la Calade. […] L’étude d’impact indique que l’électricité proviendra exclusivement de sources renouvelables ; des panneaux photovoltaïques sont effectivement prévus en façade sud-ouest et sur une partie du toit des bureaux, mais l’étude ne précise pas si l’électricité produite sera suffisante pour les besoins du projet ou quelle part de cette consommation elle couvrira."
                ],
                "source": "Mission régionale d’autorité environnementale Provence-Alpes-Côte d’Azur (MRAe). « Avis délibéré sur le projet de construction d’un data-center (DIGITAL MRS5) à Marseille (13) ». 4 avril 2024. Disponible sur : https://www.mrae.developpement-durable.gouv.fr/IMG/pdf/2024appaca16.pdf (consulté le 17 décembre 2026)."
            },
            {
                "num": 5,
                "title": "Reportage vidéo",
                "scale": "E2",
                "actor": "Rapporté par la presse",
                "paragraphs": [
                    "Pour faire tourner ces quatre data centers à Marseille, Digital Realty dit consommer 20 MW d'électricité, l'équivalent d'une ville de 25 000 habitants. Mais avec l'intelligence artificielle, cette consommation risque d'augmenter d'ici à 2030. « Il y a un point d'interrogation sur la capacité à desservir ces data centers sans renier sur l'électricité qui serait accessible, par exemple, pour l'électrification des voitures, pour l'électrification des chauffages », estime Hugues Ferreboeuf, chef de projet numérique The Shift Project. […] « Ce ne sont pas des secteurs qui créent de l'emploi. Ce sont des secteurs qui consomment du foncier à vocation économique. Donc l'idée, c'est de faire en sorte que les prochains data centers ne soient plus que dans Marseille, mais dans des zones plus disposées à les accueillir »."
                ],
                "source": "France 2 / France Télévisions (Franceinfo). « Marseille : les data centers gagnent du terrain ». 16 décembre 2025. Disponible sur : https://www.franceinfo.fr/internet/marseille-les-data-centers-gagnent-du-terrain_7683841.html (consulté le 17 décembre 2026)."
            },
            {
                "num": 6,
                "title": "Cahier d'acteur",
                "scale": "E3",
                "actor": "Déclaré par le promoteur",
                "paragraphs": [
                    "En termes de consommation électrique, Digital Realty a déployé à date 44 MW IT de capacité pour ses 4 data centers en service à Marseille. Les sites MRS5 puis MRS6 représenteront 72 MW IT supplémentaires. En incluant ces deux projets, les consommations électriques de Digital Realty à Marseille et Bouc-Bel-Air devraient augmenter de +70 % entre 2025 et 2030. […] Au-delà de MRS6 dont la livraison en plusieurs phases aura lieu entre 2026 et 2028, les projets d’expansion de Digital Realty à Marseille sont conditionnés au déploiement de nouvelles capacités de réseaux électriques sur le territoire, et plus précisément au Nord de Marseille, à Plan de Campagne. La ligne 400 kV, alimentant directement la zone Fos-Berre est donc indispensable pour y parvenir, faute de quoi les investissements pourraient être reportés sur d’autres territoires ou donner lieu à des conflits d’usage entre projets industriels."
                ],
                "source": "Digital Realty. « Le point de vue de Digital Realty ». juillet 2025. Disponible sur : https://www.debatpublic.fr/sites/default/files/2025-07/FBP-CA102-Digital-Realty.pdf (consulté le 17 décembre 2026)."
            },
            {
                "num": 7,
                "title": "Texte militant",
                "scale": "E2–E3",
                "actor": "Position de collectif",
                "paragraphs": [
                    "À Marseille, c'est une ancienne galerie minière souterraine d'eau qualité potable, la Galerie à la Mer de Gardanne, qui est détournée pour refroidir les data centers de Digital Realty, alors qu'elle pourrait servir d'autres usages. Ce système a d'ailleurs été co-financé par des fonds publics de l'ADEME et de la Région sud.",
                    "Durant l'enquête publique, les mairies des communes traversées par la galerie proposaient de l'utiliser pour arroser les parcs municipaux, pour les projets d'agriculture urbaine ou comme réserve pour les incendies. Dans une région extrêmement sèche comme Marseille, très dépendante des apports d'eau extérieurs, ces conflits d'usages pourraient être amenés à s'intensifier."
                ],
                "source": "Le collectif Le Nuage était sous nos pieds. « Construire des luttes contre les infrastructures du numérique ». 26 août 2025. Disponible sur : https://lenuageetaitsousnospieds.org/articles/2025-08-26-construire-des-luttes-contre-les-infrastructures-du-numerique.html (consulté le 17 décembre 2026)."
            },
            {
                "num": 8,
                "title": "Reportage radio",
                "scale": "E3",
                "actor": "Rapporté par la presse",
                "paragraphs": [
                    "Combien consomme en électricité un data center comme celui-ci ? « Il y a une puissance, ça, c'est le raccordement global du site. Donc là, la totalité du site avec son infrastructure, c'est un peu plus de 26 MW. Mais ce n'est pas pour ça que les clients l'utilisent 24 heures sur 24 chaque minute au même moment. Ça représente quoi 26 MW ? 26 mégawatts, c'est grosso modo la consommation d'une ville de 40 000 habitants », détaille-t-il. […] Parmi ces nouvelles installations, il y a ce projet de ligne électrique à très haute tension, qui doit traverser une partie de la Camargue. Un projet en cours qui suscite de très vives protestations de la part d'élus camarguais, des défenseurs de l'environnement ainsi que des syndicats agricoles dans les Bouches-du-Rhône."
                ],
                "source": "Damien Mestre — franceinfo / Radio France. « Data centers, paquebots géants... Au port de Marseille, le grand défi de l'électrification ». 7 décembre 2026. Disponible sur : https://www.franceinfo.fr/replay-radio/le-choix-franceinfo/la-bataille-de-l-electrification-a-marseille-port-autonome-et-data-centers-s-y-disputent-l-acces-a-l-electricite_8295332.html (consulté le 17 décembre 2026)."
            }
        ]
    }
]


STUDY_LAYOUTS: dict[str, dict[str, Any]] = {
    "ashburn": {
        "map_height_px": 430,
        "map_height_mm": 118,
        "print_font_pt": 8.4,
        "sheet2_font_pt": 8.3,
        "sheet1_cols": "1fr 1fr 1.06fr",
        "sheet2_cols": "1fr 1fr 1.18fr",
    },
    "dallas": {
        "map_height_px": 465,
        "map_height_mm": 132,
        "print_font_pt": 8.8,
        "sheet2_font_pt": 8.6,
        "sheet1_cols": "1.08fr 1.08fr 0.98fr",
        "sheet2_cols": "1fr 1fr 1.18fr",
    },
    "dublin": {
        "map_height_px": 460,
        "map_height_mm": 130,
        "print_font_pt": 8.8,
        "sheet2_font_pt": 8.7,
        "sheet1_cols": "1.06fr 1.06fr 1fr",
        "sheet2_cols": "1fr 1fr 1.18fr",
    },
    "londres": {
        "map_height_px": 460,
        "map_height_mm": 128,
        "print_font_pt": 8.7,
        "sheet2_font_pt": 8.4,
        "sheet1_cols": "1.05fr 1.05fr 1fr",
        "sheet2_cols": "1fr 1fr 1.18fr",
    },
    "marseille": {
        "map_height_px": 500,
        "map_height_mm": 144,
        "print_font_pt": 9.1,
        "sheet2_font_pt": 8.9,
        "sheet1_cols": "1.14fr 1.14fr 0.94fr",
        "sheet2_cols": "0.98fr 0.98fr 1.22fr",
    },
    "gironde": {
        "map_height_px": 490,
        "map_height_mm": 140,
        "print_font_pt": 9.1,
        "sheet2_font_pt": 8.9,
        "sheet1_cols": "1.12fr 1.12fr 0.96fr",
        "sheet2_cols": "0.98fr 0.98fr 1.22fr",
    },
    "mumbai": {
        "map_height_px": 435,
        "map_height_mm": 120,
        "print_font_pt": 8.5,
        "sheet2_font_pt": 8.4,
        "sheet1_cols": "1.02fr 1.02fr 1.04fr",
        "sheet2_cols": "1fr 1fr 1.18fr",
    },
    "singapour": {
        "map_height_px": 435,
        "map_height_mm": 120,
        "print_font_pt": 8.6,
        "sheet2_font_pt": 8.4,
        "sheet1_cols": "1.04fr 1.04fr 1.02fr",
        "sheet2_cols": "1fr 1fr 1.18fr",
    },
    "sydney": {
        "map_height_px": 475,
        "map_height_mm": 136,
        "print_font_pt": 8.6,
        "sheet2_font_pt": 8.6,
        "sheet1_cols": "1.06fr 1.06fr 1.08fr",
        "sheet2_cols": "1fr 1fr 1.18fr",
    },
    "chine_nord": {
        "map_height_px": 425,
        "map_height_mm": 116,
        "print_font_pt": 8.3,
        "sheet2_font_pt": 8.2,
        "sheet1_cols": "1fr 1fr 1.10fr",
        "sheet2_cols": "1.02fr 1.02fr 1.16fr",
    },
}


def export_case_studies(part2: list[dict[str, Any]], out_dir: Path) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    all_cases = CASE_STUDIES_PART1 + part2
    index_items = []
    for cs in all_cases:
        zid = cs["zone_id"]
        enriched = {
            **cs,
            "layout": STUDY_LAYOUTS.get(
                zid,
                {
                    "map_height_px": 450,
                    "map_height_mm": 128,
                    "print_font_pt": 8.7,
                    "sheet2_font_pt": 8.6,
                    "sheet1_cols": "1.06fr 1.06fr 1fr",
                    "sheet2_cols": "1fr 1fr 1.18fr",
                },
            ),
            "guidelines": CASE_STUDY_GUIDELINES.get(zid),
        }
        (out_dir / f"{zid}.json").write_text(
            json.dumps(enriched, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
        index_items.append(
            {
                "number": cs["number"],
                "zone_id": zid,
                "title": cs["title"],
                "doc_count": len(cs["documents"]),
                "scales": sorted({d["scale"] for d in cs["documents"]}),
            }
        )
    (out_dir / "index.json").write_text(
        json.dumps({"version": "0.1.0", "cases": index_items}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Exported {len(all_cases)} case studies ({sum(len(c['documents']) for c in all_cases)} docs).")
