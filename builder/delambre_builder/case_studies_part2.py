"""Études de cas 6 à 10 (Gironde, Mumbai, Singapour, Sydney, Chine) — système métrique."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from delambre_builder.case_studies import export_case_studies

CASE_STUDIES_PART2: list[dict[str, Any]] = [
    {
        "number": 6,
        "zone_id": "gironde",
        "title": "Les centres de données : Gironde – Gauriaguet (France)",
        "subtitle": "ÉTUDE DE CAS 6 · GÉOGRAPHIE, SECONDE · THÈME 1 — SOCIÉTÉS ET ENVIRONNEMENTS : DES ÉQUILIBRES FRAGILES",
        "default_zoom": 11.8,
        "coordinates": [-0.39295, 45.03907],
        "documents": [
            {
                "num": 1,
                "title": "Article de presse régionale",
                "scale": "E3",
                "actor": "Rapporté par la presse",
                "paragraphs": [
                    "Ce futur campus devrait peser quelque 400 mégawatts (MW) répartis en deux bâtiments, soit l’équivalent d’un demi-réacteur nucléaire. Altarea et Vantage ont retenu le groupe parisien Franc Architectures pour la conception de son premier bâtiment, le plus petit : environ 100 MW sur une superficie de sept hectares, « pour lequel une demande de permis de construire modificatif sera déposée ce mois-ci », précise Gabriel Franc, directeur général et associé du Groupe Franc Architectures. Le second centre de données, prévu ultérieurement, ferait entre 300 et 350 MW. […] Reste une interrogation : combien d’emplois ce futur centre de données générera-t-il ? Un acteur impliqué dans ce projet esquisse un début de réponse. « Des centaines d’emplois seront nécessaires pour la construction, mais une fois le site mis en service, il en faut seulement une cinquantaine. »"
                ],
                "source": "Marie Bardet-Crougnaud, Sud Ouest. « Gironde : ce data center géant qui pourrait voir le jour avant le projet bordelais ». 17 juin 2026. Disponible sur : https://www.sudouest.fr/economie/eco-et-entreprises/gironde-ce-data-center-geant-qui-pourrait-voir-le-jour-avant-le-projet-bordelais-29511563.php (consulté le 17 décembre 2026)."
            },
            {
                "num": 2,
                "title": "Délibération intercommunale",
                "scale": "E2–E3",
                "actor": "Décidé par l'autorité",
                "paragraphs": [
                    "Le projet de datacenter porté par Altarea à Peujard et Gauriaguet soulève des questions qui concernent l’ensemble du Grand Cubzaguais. Au regard de ses compétences, notamment en matière de développement économique et d’aménagement, la Communauté de communes souhaite organiser un cadre de travail collectif pour examiner ses conséquences et éclairer ses décisions. […] Les travaux porteront notamment sur les consommations d’eau et d’énergie, les effets sur l’environnement et le cadre de vie, les risques et nuisances, les emplois, ainsi que les retombées économiques et fiscales attendues pour les communes et la Communauté de communes. Ces retombées devront être précisées et étayées par le porteur de projet et les organismes compétents."
                ],
                "source": "Conseil communautaire de Grand Cubzaguais Communauté de communes. « Projet de datacenter à Peujard et Gauriaguet – Démarche de transparence et de participation du public ». 2 décembre 2026. Disponible sur : https://data.grand-cubzaguais.fr/OpenData/0_Actes_administratifs/2026/n2026_214_projet_datacenter_transparence_commissio_20261203165902213560.pdf (consulté le 17 décembre 2026)."
            },
            {
                "num": 3,
                "title": "Communiqué d'association",
                "scale": "E2",
                "actor": "Position d'association",
                "paragraphs": [
                    "Prévue à terme comme la plus grande zone d’activité de Gironde, l’énorme base logistique était censée voir le jour en 2027. Vantée par son promoteur comme un modèle vertueux de développement durable, ce projet de plateforme logistique était prévu pour être connecté au réseau ferroviaire, afin de limiter le trafic routier de camions.",
                    "Que nenni ! Cette option est abandonnée faute de clients intéressés. Aux dernières nouvelles, une partie du trafic de camions serait remplacée par un trafic d’électrons (verts ?) pour alimenter un projet de Data Center sur ce site.",
                    "Ce changement d’affectation d’une partie de l’immense zone industrielle de Gauriaguet et Peujard passe à tout le moins par de nouvelles autorisations administratives (enquête publique, permis de construire, ...) dans lesquelles l’argument fatal « projet d’intérêt public majeur » invoqué initialement pour justifier les impacts environnementaux de la plateforme logistique serait à nouveau resservi pour justifier le Data Center."
                ],
                "source": "SEPANSO Gironde. « Nord-Gironde : artificialisation à grande vitesse ». 10 octobre 2026. Disponible sur : https://www.sepanso33.org/spip.php?article311 (consulté le 17 décembre 2026)."
            },
            {
                "num": 4,
                "title": "Pétition de riverains",
                "scale": "E3",
                "actor": "Position de riverains",
                "paragraphs": [
                    "Nous alertons sur un projet d’aménagement industriel à Gauriaguet / Peujard qui menace la santé et l’environnement. Un complexe d’entrepôts et de data centers géants de 40 hectares doit s’implanter à moins de 500 mètres d’habitations et en bordure d’espaces forestiers. […] Les informations communiquées de la seule part du porteur de projet minimisent la nature réelle des installations et occultent les impacts possibles liés aux refroidissements, aux postes électriques, au bruit 24h/24 et infrasons. […] Une expertise acoustique indépendante couvrant bruit continu, infrasons et ultrasons doit être mandatée. Une étude écologique sur les corridors faunistiques et les effets sur les habitats doit être réalisée et rendue publique."
                ],
                "source": "Riverains et initiateurs de la pétition, hébergée par GreenVoice. « Non au Data center XXL Gauriaguet Peujard ». 2 décembre 2026. Disponible sur : https://agir.greenvoice.fr/petitions/non-au-data-center-xxl-gauriauget-peujard (consulté le 17 décembre 2026)."
            },
            {
                "num": 5,
                "title": "Carte de presse régionale",
                "scale": "E1",
                "actor": "Rapporté par la presse",
                "paragraphs": [
                    "Mais avec une puissance colossale de 400 mégawatts, le site de Gauriaguet paraît hors norme. Ce data center représenterait à lui seul plus de 92 % de la puissance installée dans la région, et 94 % des besoins en électricité et en eau consommés par le secteur.",
                    "D’après Data for Good, son appétit énergétique équivaudrait à lui seul à la consommation de 730 000 foyers, seize fois plus que l’ensemble des huit autres data centers. Et il avalerait chaque année plus de 9,7 millions de m³ d’eau, l’équivalent de la consommation de 209 078 personnes. Le début des travaux pourrait se faire début 2027, indique Placéco."
                ],
                "source": "Sudouest.fr. « Data centers : dans le Sud-Ouest, huit sites déjà existants, et un futur géant qui inquiète ». 3 décembre 2026. Disponible sur : https://www.sudouest.fr/economie/economie-du-numerique/carte-data-centers-dans-le-sud-ouest-huit-sites-deja-existants-et-un-futur-geant-qui-inquiete-31767271.php (consulté le 17 décembre 2026)."
            },
            {
                "num": 6,
                "title": "Article de presse (eau)",
                "scale": "E3",
                "actor": "Rapporté par la presse",
                "paragraphs": [
                    "Le futur data center de Gauriaguet, village de Haute-Gironde, aurait besoin chaque année d’autant d’électricité que 730 000 foyers. L’estimation a été publiée jeudi par une association, qui lui prête aussi la consommation d’eau de 209 000 personnes. Le campus n’existe pourtant que sur plan, au bord de la nationale, sur un terrain d’abord promis à des entrepôts. Dans ce coin de Gironde, l’eau a manqué au robinet fin mai, et une élue du secteur se demande si la ressource suffira. […] Le terrain de la Marquette, entre Gauriaguet et Peujard, n’a pas été pensé pour l’informatique. En avril 2024, Pitch Immo, filiale d’Altarea, avait obtenu ses permis pour une base logistique de quatre entrepôts. Elle devait couvrir 38 hectares de terres agricoles, selon Rue89Bordeaux."
                ],
                "source": "Rémy Martineau, Ouest-France – Passion Aquitaine. « Privé d’eau fin mai, ce village girondin attend un data center géant de 730 000 foyers ». 6 décembre 2026. Disponible sur : https://passion-aquitaine.ouest-france.fr/data-center-gauriaguet-gironde-eau-electricite/ (consulté le 17 décembre 2026)."
            },
            {
                "num": 7,
                "title": "Fiche du schéma de gestion des eaux",
                "scale": "E1–E2",
                "actor": "Produit par une institution",
                "paragraphs": [
                    "Pour satisfaire les différents usages, près de 320 millions de mètres cubes d’eau sont prélevés chaque année en Gironde. Ce volume provient pour une moitié des eaux superficielles et des nappes phréatiques, et pour l’autre moitié, des nappes profondes. Certaines nappes profondes sont localement surexploitées ou en limite de surexploitation. La préservation et la gestion des ressources souterraines profondes sont réglementées par un Schéma d’Aménagement et de Gestion des Eaux, le SAGE Nappes Profondes de Gironde. […] Il apparaît une surexploitation globale de l’Éocène (inférieur à moyen) avec une baisse généralisée de la piézométrie."
                ],
                "source": "SIGES Nouvelle-Aquitaine. « SAGE Nappes profondes de Gironde ». 8 août 2024. Disponible sur : https://www.siges.fr/fr/mon-territoire/nouvelle-aquitaine/sage-nappes-profondes-de-gironde (consulté le 17 décembre 2026)."
            },
            {
                "num": 8,
                "title": "Reportage de télévision régionale",
                "scale": "E3",
                "actor": "Rapporté par la presse",
                "paragraphs": [
                    "À Gauriaguet, en Gironde, un immense projet de logistique et de data center pourrait voir le jour. Une aubaine pour la commune qui peine à développer son activité économique. Le projet suscite cependant quelques inquiétudes sur sa consommation en eau et en électricité. […] L'entreprise, Altarea, assure travailler à « la conception, la commercialisation et la réalisation de ce campus, sur un terrain détenu par Altarea et disposant d'une autorisation de raccordement électrique de 400 mégawatts », fait savoir Altarea. […] « Nous sommes très attentifs sur les exigences de ce projet en termes d'accès à l'eau et à l'électricité », avertit de son côté Valérie Guinaudie, présidente de la communauté de communes du Grand Cubzaguais. En effet, les data centers nécessitent de l'eau ou des ventilateurs afin d'être refroidis."
                ],
                "source": "Camille Michelland et Nathalie Pinard de Puyjoulon — France 3 Nouvelle-Aquitaine. « Pas encore sorti de terre, le projet de data center géant en Gironde inquiète déjà les habitants ». 13 juin 2026. Disponible sur : https://france3-regions.franceinfo.fr/nouvelle-aquitaine/gironde/bordeaux/pas-encore-sorti-de-terre-le-projet-de-data-center-geant-en-gironde-inquiete-deja-les-habitants-3367348.html (consulté le 17 décembre 2026)."
            }
        ]
    },
    {
        "number": 7,
        "zone_id": "mumbai",
        "title": "Les centres de données : Mumbai / Navi Mumbai (Inde)",
        "subtitle": "ÉTUDE DE CAS 7 · GÉOGRAPHIE, SECONDE · THÈME 1 — SOCIÉTÉS ET ENVIRONNEMENTS : DES ÉQUILIBRES FRAGILES",
        "default_zoom": 10.8,
        "coordinates": [73.02357, 19.1093],
        "documents": [
            {
                "num": 1,
                "title": "Document de politique publique",
                "scale": "E1",
                "actor": "Décidé par l'autorité",
                "paragraphs": [
                    "Le Maharashtra est un important pôle de technologie et d’innovation. Depuis les années 1990, l’État est devenu un pôle majeur pour les secteurs des technologies de l’information et des services qui leur sont associés (IT & ITeS), de l’électronique et de l’externalisation captive des activités des entreprises, développant ainsi un avantage concurrentiel sur les marchés nationaux et mondiaux. Grâce à l’amélioration constante des infrastructures, des compétences et de l’écosystème politique, l’État est devenu une destination de premier plan pour les entreprises informatiques, qui se développent au-delà de Mumbai, Pune et Thane, jusqu’à des districts comme Raigad, Nagpur, Aurangabad, Nasik et Kolhapur. […] • Capacité électrique la plus élevée : le Maharashtra dispose d’un réseau électrique solide et d’une disponibilité d’électricité permettant de répondre aux besoins du secteur IT & ITeS dans l’État.",
                    "• Infrastructures solides : la Maharashtra Industrial Development Corporation (MIDC), la City and Industrial Development Corporation of Maharashtra Limited (CIDCO), ainsi que le secteur privé, ont développé des parcs informatiques publics et privés dans l’État pour répondre aux besoins des unités IT & ITeS."
                ],
                "source": "Government of Maharashtra, Industries Department. « Maharashtra IT-ITeS Policy 2023 ». 2023. Disponible sur : https://industry.maharashtra.gov.in/sites/default/files/2025-09/it-policy-booklet_1_11zon.pdf (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 2,
                "title": "Étude de marché (présentation)",
                "scale": "E2",
                "actor": "Déclaré par un acteur du marché",
                "paragraphs": [
                    "Une contrainte plus structurelle se dessine désormais autour de l’allocation d’électricité du réseau pour le marché de Mumbai. MSEDCL a alloué environ 6 GW de capacité électrique du réseau aux centres de données du principal pôle de Navi Mumbai. Selon le suivi actuel de Structure Research, la capacité engagée et en construction approche déjà ce seuil sur une base nette en MW ; toute nouvelle expansion de grande ampleur dépendant du réseau dans les pôles établis de Navi Mumbai se heurte donc à un plafond que la seule réforme des procédures d’autorisation ne peut résoudre.",
                    "Cette situation accélère deux réponses déjà engagées. Premièrement, les nouveaux projets se déplacent vers des zones périphériques telles que Panvel, Taloja et Rasayani, où des infrastructures de sous-stations distinctes peuvent être mises en service indépendamment du réseau contraint du pôle central. Deuxièmement, les opérateurs adoptent à grande échelle la production d’énergie renouvelable captive, rendue possible par le cadre mis en place par le Maharashtra en octobre 2025, qui autorise les parcs de centres de données à produire et à distribuer leur propre électricité, en remplacement partiel de leur dépendance au réseau."
                ],
                "source": "Structure Research. « Mumbai + Pune DCAI Report 2026: Data Centre Colocation, Hyperscale Cloud, AI & Interconnection ». 6 juillet 2026. Disponible sur : https://www.structureresearch.net/product/mumbai-pune-dcai-report-2026-data-centre-colocation-hyperscale-cloud-ai-interconnection/ (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 3,
                "title": "Fiche de conflit d'usage",
                "scale": "E3",
                "actor": "Produit par une ONG de recherche",
                "paragraphs": [
                    "En 2024, le gouvernement du Maharashtra a approuvé la création de parcs intégrés de centres de données verts, avec un investissement attendu de 1,60 lakh crore de roupies. Dans le cadre du projet, le gouvernement de l’État prévoit d’installer trois centres de données d’une capacité de 500 MW chacun à Mumbai et Navi Mumbai. […] Auparavant, le gouvernement du Maharashtra avait annoncé la fermeture de la centrale thermique de Tata à Trombay et des centrales électriques d’Adani à Mahul afin de réduire la pollution de l’air. Cependant, en 2023, les deux centrales ont obtenu des prolongations d’exploitation, compte tenu de la hausse de la demande d’énergie, notamment de celle des centres de données à Mumbai. Un rapport divulgué a révélé que Mumbai compte 16 centres de données AWS appartenant à Amazon et qu’en 2023, les besoins en énergie de ces seuls centres de données ont dépassé 624 518 MWh, soit l’équivalent de la consommation énergétique de 400 000 ménages."
                ],
                "source": "Shubham Kothari — Land Conflict Watch. « Green data centres or carbon lock-in? Energy, water and environmental concerns in Mahul, Mumbai ». avril 2026. Disponible sur : https://www.landconflictwatch.org/conflicts/green-data-centres-or-carbon-lock-in-energy-water-and-environmental-concerns-in-mahul-mumbai (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 4,
                "title": "Résolution gouvernementale",
                "scale": "E1",
                "actor": "Décidé par l'autorité",
                "paragraphs": [
                    "La ville de Mumbai compte le plus grand nombre de stations d’atterrissement de câbles sous-marins du pays, reliant ainsi la région Asie-Pacifique aux parties est et ouest du monde. C’est le plus grand lien pour l’expansion des marchés mondiaux. La NITI Aayog a récemment publié, avec la coopération du gouvernement de l’État, un rapport visant à faire de la région métropolitaine de Mumbai une économie de mille milliards de dollars. Il souligne que la région métropolitaine de Mumbai peut devenir un pôle de parcs intégrés de centres de données, et notamment un pôle de centres de données verts. Grâce à un approvisionnement électrique durable, à la possibilité d’atterrissement des câbles sous-marins et à la disponibilité de main-d’œuvre technique qualifiée, la zone 1 (Mumbai et Navi Mumbai) se développe comme un pôle de centres de données de l’Asie-Pacifique. […] Cependant, la grande quantité d’énergie consommée par les centres de données suscite également une forte inquiétude concernant le réchauffement climatique."
                ],
                "source": "Gouvernement du Maharashtra, Département de l’industrie, de l’énergie, du travail et des mines. « Établissement de parcs de centres de données intégrés verts dans l’État ». 9 octobre 2024. Disponible sur : https://gr.maharashtra.gov.in/Site/Upload/Government%20Resolutions/English/202410091138509610.pdf (consulté le 17 décembre 2026). Extrait traduit du marathi."
            },
            {
                "num": 5,
                "title": "Communiqué statistique officiel",
                "scale": "E1",
                "actor": "Produit par une institution",
                "paragraphs": [
                    "Le secteur des centres de données en Inde connaît une croissance régulière. La capacité des centres de données du pays est passée de 375 MW en 2020 à plus de 1 500 MW jusqu’en 2025. Les centres de données sont répartis dans tout le pays et, selon les sources du secteur, les principales capacités se trouvent dans les villes suivantes : […] Quatre (4) systèmes de câbles sous-marins sont actuellement en cours de mise en service dans différentes stations d’atterrissement de câbles (CLS) par divers fournisseurs de services de télécommunications (TSP). Les détails figurent au tableau 1 de l’annexe I. En outre, trois (3) systèmes de câbles sous-marins sont en projet par différents TSP, qui ont soumis des demandes au DoT. Les détails figurent au tableau 2 de l’annexe I et, à ce jour, le gouvernement ne prévoit pas d’établir de nouvelles passerelles sous-marines."
                ],
                "source": "Press Information Bureau (PIB), ministère de l’Électronique et des Technologies de l’information, gouvernement indien. « Data centre capacity in the country has grown from 375 MW in 2020 to more than 1500 MW ». 18 mars 2026. Disponible sur : https://pib.gov.in/PressReleasePage.aspx?PRID=2241783 (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 6,
                "title": "Article de presse locale",
                "scale": "E3",
                "actor": "Rapporté par la presse",
                "paragraphs": [
                    "Pour certains, le terrain voisin de leurs maisons, autrefois occupé par une entreprise chimique, était resté vacant. Une installation Amazon semblait être une occasion pour une communauté qui avait déjà perdu ses moyens de subsistance lorsque l’usine avait fermé. Ce n’est que plus tard que les habitants ont appris ce qui allait réellement être construit : un centre de données hyperscale de 21,4 hectares, qui devrait consommer 422 MW d’électricité, 125 000 litres d’eau traitée par jour et disposer de 193 générateurs diesel en réserve. […] Cette découverte a transformé l’enthousiasme en résistance. Pour les villageois et les habitants des vastes ensembles d’appartements voisins du site, la question n’est plus de savoir ce qu’Amazon pourrait apporter à Thane, mais ce que la ville devra peut-être lui céder : de l’eau, de l’électricité, du calme et, craignent-ils, un peu plus d’espace pour respirer."
                ],
                "source": "Nayonika Bose et Mohamed Thaver, The Indian Express. « In the shadow of the cloud: Thane protests proposed hyperscale data centre ». 6 septembre 2026. Disponible sur : https://indianexpress.com/article/cities/mumbai/the-rise-against-data-centres-10865048/ (consulté le 17 décembre 2026). Extrait traduit de l'anglais (unités converties en système métrique)."
            },
            {
                "num": 7,
                "title": "Enquête journalistique",
                "scale": "E2–E3",
                "actor": "Rapporté par la presse",
                "paragraphs": [
                    "Les centres de données de colocation d’Amazon à Mumbai ont utilisé 624 518 mégawattheures d’électricité en 2023, assez pour alimenter plus de 400 000 foyers indiens pendant un an, montrent les données divulguées. L’Inde s’apprête à dépasser le Japon et l’Australie pour devenir le deuxième plus grand utilisateur d’électricité des centres de données dans la région Asie-Pacifique, selon les prévisions de S&P. D’ici 2030, les centres de données consommeront un tiers de l’énergie de Mumbai, selon Ankit Saraiya, directeur général de Techno & Electric Engineering, un fournisseur indien d’infrastructures électriques. […] Alors qu’elle s’efforce de répondre à la demande croissante d’électricité, l’administration de l’État du Maharashtra a prolongé d’au moins cinq ans la durée de vie de la centrale à charbon de Tata, à Mahul. Elle a également reporté la fermeture d’une centrale de 500 mégawatts exploitée par le rival de Tata, Adani Group, au nord de la ville."
                ],
                "source": "Luke Barratt, Atika Rehman et Sushmita — The Guardian et SourceMaterial. « ‘It’s hell for us here’: Mumbai families suffer as datacentres keep the city hooked on coal ». 24 novembre 2025. Disponible sur : https://www.theguardian.com/technology/2025/nov/24/mumbai-datacentres-coal-air-pollution (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 8,
                "title": "Article de presse",
                "scale": "E1",
                "actor": "Rapporté par la presse",
                "paragraphs": [
                    "Selon la Banque mondiale, l’Inde compte 18 % de la population mondiale, mais seulement 4 % de ses ressources en eau, ce qui en fait l’un des pays les plus exposés au stress hydrique au monde. La consommation d’eau des centres de données en Inde, quant à elle, devrait plus que doubler, passant de 150 milliards de litres en 2025 à 358 milliards de litres d’ici 2030, ce qui accentuera la pression sur ses nappes phréatiques. De plus, la plupart des centres de données indiens sont concentrés dans des pôles urbains comme Mumbai, Hyderabad, Chennai et Bengaluru, où les besoins en eau concurrents sont importants. Selon des experts, une opposition des habitants ou une perte des licences de construction et d’exploitation de ces centres en raison du stress hydrique croissant pourrait durement affecter le secteur à long terme."
                ],
                "source": "Nikhil Inamdar, BBC News. « India's data centre boom confronts a looming water challenge ». 9 novembre 2025. Disponible sur : https://www.bbc.com/news/articles/cgr417pwek7o (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            }
        ]
    },
    {
        "number": 8,
        "zone_id": "singapour",
        "title": "Les centres de données : Singapour",
        "subtitle": "ÉTUDE DE CAS 8 · GÉOGRAPHIE, SECONDE · THÈME 1 — SOCIÉTÉS ET ENVIRONNEMENTS : DES ÉQUILIBRES FRAGILES",
        "default_zoom": 11.2,
        "coordinates": [103.73479, 1.32042],
        "documents": [
            {
                "num": 1,
                "title": "Fiche d'information officielle",
                "scale": "E1",
                "actor": "Décidé par l'autorité",
                "paragraphs": [
                    "Les quatre centres de données soutenus se sont engagés à dépasser les exigences minimales de durabilité imposées dans le cadre du DC-CFA2 et alimenteront plus de 50 % de leur capacité de centres de données grâce à des sources d’énergie verte. Ces centres de données seront également parmi les plus performants en matière d’efficacité énergétique, en adoptant des technologies avancées telles que le refroidissement liquide et en utilisant des équipements informatiques 100 % efficaces sur le plan énergétique. […] Afin de permettre au secteur des centres de données de fonctionner de manière plus durable, JTC développe un parc de centres de données à faible émission de carbone sur Jurong Island, afin de tirer parti des synergies potentielles en matière de technologies bas carbone au sein de l’écosystème de l’île. Les centres de données soutenus dans le cadre du DC-CFA2 implanteront leurs installations sur Jurong Island. […] EDB et IMDA continueront de consulter les acteurs du secteur et examineront la nécessité de lancer un nouvel appel à candidatures dans 18 à 24 mois, afin de soutenir les priorités stratégiques de Singapour."
                ],
                "source": "Singapore Economic Development Board (EDB) et Infocomm Media Development Authority (IMDA). « Fact Sheet – Four Data Centre Proposals Selected as Part of Second Data Centre – Call for Application ». 21 août 2026. Disponible sur : https://www.edb.gov.sg/content/dam/edb-en/about-edb/media-releases/news/four-data-centre-proposals-selected-as-part-of-second-data-centre/Fact%20Sheet%20-Four%20data%20centre%20proposals%20selected%20as%20part%20of%20second%20data%20centre.pdf (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 2,
                "title": "Article de presse (Johor)",
                "scale": "E1",
                "actor": "Rapporté par la presse",
                "paragraphs": [
                    "La proximité de Johor avec Singapour a conduit de nombreuses multinationales basées dans la cité-État à s’étendre de l’autre côté de la chaussée afin de profiter du coût moins élevé des terrains, de la construction et de l’exploitation à Johor, notamment des tarifs de l’électricité, pour leurs centres de données. Le professeur associé Lee Poh Seng, de la faculté d’ingénierie de l’Université nationale de Singapour (NUS), a déclaré que la situation géographique de Johor constituait un « avantage stratégique ». […] Alors que Johor pourrait devenir un arrière-pays pour les centres de données d’entreprises établies à Singapour, ce qui suscite de l’optimisme, certains experts avertissent que ce secteur est énergivore et nécessite une grande quantité d’eau et d’électricité, ainsi qu’un approvisionnement régulier. Johor a récemment connu des interruptions périodiques de ces deux approvisionnements.",
                    "En avril, certaines parties du sud de Johor auraient connu des pénuries d’eau pendant la période de Hari Raya, ce qui a conduit le gouvernement de l’État à demander à la principale compagnie d’approvisionnement en eau de l’État, Ranhill SAJ, de déployer des camions-citernes dans les zones les plus touchées."
                ],
                "source": "Amir Yusof, Channel NewsAsia (CNA). « Johor’s data centres getting a boost from the Singapore factor; water, power remain bottlenecks ». 6 mai 2024. Disponible sur : https://www.channelnewsasia.com/asia/malaysia-johor-data-centres-nvidia-ytl-kulai-sedenak-sez-us-china-trade-war-4310496 (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 3,
                "title": "Article scientifique",
                "scale": "E1–E2",
                "actor": "Produit par la recherche",
                "paragraphs": [
                    "En 2021, Singapour compte 93 centres de données d’une capacité totale supérieure à 1 000 MW, ce qui en fait le premier pôle de centres de données de la région Asie-Pacifique et le troisième au monde, malgré sa superficie limitée. Étant donné la rareté des terres, les centres de données sont en concurrence avec d’autres activités économiques et sociales pour l’espace. Par conséquent, les gouvernements doivent arbitrer l’utilisation des terres afin de répondre aux autres besoins liés à la productivité économique, à la diversité industrielle et aux besoins sociaux. […] La position de Singapour comme pôle de centres de données d’Asie du Sud-Est est fragilisée par ses contraintes physiques, qui limitent l’expansion du secteur. En raison des préoccupations concernant la consommation d’énergie et les émissions de carbone, le gouvernement singapourien a interdit la construction de nouveaux centres de données en 2019. Lorsque le moratoire a été levé en 2022, de nouvelles exigences et restrictions en matière de construction ont été mises en place pour gérer l’impact environnemental du secteur."
                ],
                "source": "Felicia H. M. Liu, Karen P. Y. Lai, Bertrand Seah, Winston T. L. Chow et al. — npj Urban Sustainability. « Decarbonising digital infrastructure and urban sustainability in the case of data centres ». 23 avril 2025. Disponible sur : https://www.nature.com/articles/s42949-025-00203-1 (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 4,
                "title": "Feuille de route gouvernementale",
                "scale": "E1",
                "actor": "Décidé par l'autorité",
                "paragraphs": [
                    "Aujourd’hui, Singapour est un pôle régional de centres de données, avec une capacité totale dépassant 1,4 gigawatts. Les centres de données y bénéficient de la position internationale plus large de Singapour en tant que pôle commercial et numérique. […] Les centres de données du monde entier consomment beaucoup d’électricité et d’eau. Les acteurs du secteur et les gouvernements du monde entier sont de plus en plus conscients que les centres de données ne peuvent pas continuer à croître de manière non durable sans gérer leur empreinte en ressources. Il s’agit d’un enjeu mondial. […] Nous visons à fournir au moins 300 mégawatts (MW) de capacité supplémentaire à court terme, et bien davantage grâce au déploiement d’énergies vertes. Grâce à cette capacité supplémentaire, nous visons à amorcer des approches novatrices pour accélérer l’efficacité énergétique, ainsi que des approches hybrides permettant de libérer une capacité supplémentaire grâce aux énergies vertes."
                ],
                "source": "Infocomm Media Development Authority (IMDA). « Green Data Centre Roadmap ». 2024. Disponible sur : https://www.imda.gov.sg/-/media/imda/files/how-we-can-help/green-dc-roadmap/green-dc-roadmap.pdf (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 5,
                "title": "Tableau statistique",
                "scale": "E1",
                "actor": "Produit par une institution",
                "table": {
                    "caption": "Mix de combustibles pour la production électrique (%, 2022–2025)",
                    "rows": [
                        ["2022 — pétrole / gaz naturel / autres / total", "2,57 | 92,02 | 5,41 | 100"],
                        ["2023 — pétrole / gaz naturel / autres / total", "0,38 | 94,47 | 5,15 | 100"],
                        ["2024 — pétrole / gaz naturel / autres / total", "0,37 | 94,04 | 5,59 | 100"],
                        ["2025 — pétrole / gaz naturel / autres / total", "0,29 | 93,11 | 6,60 | 100"]
                    ]
                },
                "paragraphs": [],
                "source": "Energy Market Authority (EMA). « % Fuel Mix for Generation ». s. d. Disponible sur : https://www.ema.gov.sg/content/dam/corporate/resources/statistics/files/pdf/Fuel-Mix-for-Electricity-Generation-Yearly.pdf.coredownload.pdf (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 6,
                "title": "Référentiel statistique sur l'eau",
                "scale": "E1",
                "actor": "Produit par une institution",
                "table": {
                    "caption": "Repères sectoriels d’efficacité de l’eau — valeurs médianes (décembre 2025)",
                    "rows": [
                        ["Centres de données — consommation d’eau par MWh", "2,1 m³ / MWh"],
                        ["Bâtiments de bureaux avec tour de refroidissement à eau", "1,0 m³ / m² / an"],
                        ["Centres commerciaux", "1,1 m³ / m² / an"],
                        ["Hôtels 4 étoiles avec tour de refroidissement à eau", "0,53 m³ / nuitée"],
                        ["Blanchisseries commerciales", "13,1 m³ / tonne"]
                    ]
                },
                "paragraphs": [],
                "source": "PUB, Singapore’s National Water Agency. « Sectoral Water Efficiency Benchmark ». décembre 2025. Disponible sur : https://www.pub.gov.sg/Public/WaterLoop/Water-Conservation/Resources-on-Water-Efficiency-Measures/Sectoral-Water-Efficiency-Benchmark (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 7,
                "title": "Article de presse (site)",
                "scale": "E3",
                "actor": "Rapporté par la presse",
                "paragraphs": [
                    "L’île industrielle accueillera également le plus grand parc de centres de données à faible empreinte carbone de Singapour, avec 20 hectares supplémentaires réservés à cet usage. Cela représente environ 25 terrains de football. […] Les terrains réservés au parc de centres de données et aux nouvelles énergies se trouvent principalement dans le sud-ouest et le nord-ouest de l’île. Certaines de ces zones sont encore boisées. […] Pour le plus grand parc de centres de données verts de Singapour, les quelque 20 hectares de terrain peuvent fournir jusqu’à 700 MW de capacité électrique aux installations. Les centres de données moyens nécessitent de 5 MW à 10 MW d’énergie, selon l’Agence internationale de l’énergie. Les grands centres de données hyperscale, de plus en plus courants, ont des besoins en puissance de 100 MW ou plus."
                ],
                "source": "Shabana Begum, The Straits Times (article publié sur le site de JTC). « Jurong Island to host S’pore’s largest green data centre park; 10% of land set aside for new energies ». 27 octobre 2025. Disponible sur : https://www.jtc.gov.sg/jurongisland/story-articles/jurong-island-to-host-largest-green-data-centre-park-in-singapore (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 8,
                "title": "Plan directeur d'aménagement",
                "scale": "E2",
                "actor": "Décidé par l'autorité",
                "paragraphs": [
                    "Réserver des terrains pour de nouveaux centres de données afin de stocker et de traiter les vastes quantités de données nécessaires au fonctionnement des services numériques dont les entreprises et les consommateurs dépendent au quotidien. […] Aujourd’hui, Singapour est un pôle régional de centres de données, avec une capacité totale supérieure à 1,4 gigawatt. L’Infocomm Media Development Authority (IMDA) s’associe au secteur pour définir une croissance durable des centres de données dans le cadre du Green Data Centre Roadmap. […] Un exemple réussi de mise en œuvre du Tropical Data Centre Standard est BDx, un fournisseur de centres de données en colocation à Singapour. L’installation a réduit de 7 % la consommation d’énergie liée au refroidissement, simplement en faisant passer les températures de fonctionnement de 23 °C à 25 °C. Cela a été rendu possible grâce à la concertation avec les clients et à l’utilisation de l’analyse prédictive fondée sur l’intelligence artificielle pour ajuster les températures en temps réel."
                ],
                "source": "Urban Redevelopment Authority (URA). « A Green and Digital Future Economy ». 4 juin 2026. Disponible sur : https://www.ura.gov.sg/land-planning/master-plan/master-plan-2025/themes/enabling-sustainable-growth/a-green-and-digital-future-economy/ (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            }
        ]
    },
    {
        "number": 9,
        "zone_id": "sydney",
        "title": "Les centres de données : Sydney (Australie)",
        "subtitle": "ÉTUDE DE CAS 9 · GÉOGRAPHIE, SECONDE · THÈME 1 — SOCIÉTÉS ET ENVIRONNEMENTS : DES ÉQUILIBRES FRAGILES",
        "default_zoom": 10.6,
        "coordinates": [151.12567, -33.7815],
        "documents": [
            {
                "num": 1,
                "title": "Dossier du portail d'urbanisme",
                "scale": "E3",
                "actor": "Dossier instruit par l'autorité",
                "paragraphs": [
                    "Construction et exploitation d’un centre de données d’une capacité opérationnelle de 612 MW, comprenant trois bâtiments de stockage de données de deux étages, dont 340 générateurs diesel de secours, un stockage de carburant diesel, un poste électrique sur site, des travaux d’aménagement et des places de stationnement."
                ],
                "source": "NSW Department of Planning and Environment — Planning Portal. « NEXTDC S7 Data Centre, Eastern Creek ». s. d. Disponible sur : https://www.planningportal.nsw.gov.au/major-projects/projects/nextdc-s7-data-centre-eastern-creek (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 2,
                "title": "Article de presse",
                "scale": "E2–E3",
                "actor": "Rapporté par la presse",
                "paragraphs": [
                    "Parmi les plus de 90 centres approuvés par le gouvernement de Nouvelle-Galles du Sud figure le projet de Marsden Park, dans l’ouest de Sydney, qui a reçu le feu vert en novembre. Il sera le plus grand centre de données de l’hémisphère sud — un projet de 3,1 milliards de dollars australiens porté par le promoteur australien CDC. […] Un autre problème lié aux centres de données est leur impact sur l’approvisionnement en eau potable. Les centres de données nécessitent de très grandes quantités d’énergie et d’eau, car le seul moyen de refroidir les innombrables puces d’IA qui répondent à chaque petite requête d’un chatbot est de faire circuler de l’eau froide dans les salles de serveurs.",
                    "Bien que certains centres de données de Nouvelle-Galles du Sud utilisent déjà de l’eau recyclée, ils consomment jusqu’à 3,5 milliards de litres d’eau potable de Sydney par an. Bien que cela représente moins de 1 pour cent de la demande totale en eau de la ville, Sydney Water prévoit que la consommation des centres de données représentera 25 pour cent d’ici 2035."
                ],
                "source": "Varsha Yajman, The Saturday Paper. « Public unrest heats up over Western Sydney’s data centres ». 4 avril 2026. Disponible sur : https://www.thesaturdaypaper.com.au/news/health/2026/04/04/public-unrest-heats-over-western-sydneys-data-centres (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 3,
                "title": "Lignes directrices d'aménagement",
                "scale": "E1",
                "actor": "Décidé par l'autorité",
                "paragraphs": [
                    "Le gouvernement de NSW soutient l’investissement dans les centres de données afin de stimuler la croissance économique, la création d’emplois et l’innovation, et de renforcer l’accès de la population à des services numériques fiables.",
                    "Les lignes directrices soutiennent l’investissement dans les centres de données en NSW tout en gérant les effets sur les ressources en énergie et en eau, et en protégeant les besoins des communautés, des ménages et des entreprises.",
                    "Elles demandent aux centres de données de financer les infrastructures énergétiques et hydrauliques dont ils ont besoin, et de gérer les impacts environnementaux de leurs activités, à mesure que l’ampleur des investissements dans le secteur augmente. […] Le Cadre de politique du gouvernement de NSW relatif aux centres de données comprend 3 piliers qui réunissent un ensemble complet de politiques à mettre en œuvre par l’intermédiaire du système de planification, de la réglementation énergétique et de la tarification de l’eau. Les 3 piliers reflètent une approche équilibrée et fondée sur des données probantes qui soutiendra l’investissement en NSW tout en protégeant les intérêts des ménages, des entreprises et des communautés."
                ],
                "source": "Infrastructure NSW, gouvernement de Nouvelle-Galles du Sud. « Data Centres ». s. d. Disponible sur : https://www.infrastructure.nsw.gov.au/expert-advice/data-centres/ (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 4,
                "title": "Communiqué d'enquête parlementaire",
                "scale": "E1",
                "actor": "Produit par une institution",
                "paragraphs": [
                    "Le rapport formule 26 recommandations au gouvernement de la Nouvelle-Galles du Sud, visant notamment à garantir que le développement des centres de données et les procédures d’approbation prennent correctement en compte les effets cumulés et les préoccupations exprimées par les habitants et les experts locaux. Le rapport examine également le cadre actuel de planification des centres de données, étudie leurs besoins en énergie et en eau, et considère leurs effets plus larges sur la société. […] La présidente du comité, Mme Abigail Boyd, députée au Conseil législatif, a déclaré : « Cette enquête intervient en pleine frénésie autour des centres de données alimentée par l’IA, qui se multiplient et exercent une pression croissante sur les ressources partagées en énergie et en eau, ainsi que sur les communautés et les habitants locaux. L’ampleur des projets prévus est stupéfiante : ils menacent de consommer des volumes incompréhensiblement importants d’énergie et d’eau pour répondre à leurs besoins. Il n’existe toujours aucune exigence contraignante pour cette catégorie de projets afin de répondre à ces préoccupations. »"
                ],
                "source": "NSW Legislative Council Public Accountability and Works Committee. « INQUIRY INTO DATA CENTRES – REPORT TABLED ». 5 novembre 2026. Disponible sur : https://files.parliament.nsw.gov.au/fileapi/ParlFiles/GetArtifact/Media%20Release%20-%20Report%20Tabled%20Data%20Centres%20-%205%20November%202026.pdf?serverRelativeUrl=/lcdocs/other/24720/Media%20Release%20-%20Report%20Tabled%20Data%20Centres%20-%205%20November%202026.pdf (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 5,
                "title": "Page de l'opérateur d'eau",
                "scale": "E2",
                "actor": "Produit par l'opérateur public",
                "paragraphs": [
                    "Avec l’essor de l’IA et de l’informatique en nuage, davantage de centres de données sont prévus dans toute la région de Sydney. Ils dégagent aussi une chaleur importante et peuvent nécessiter de grands volumes d’eau pour être refroidis. […] Certains centres de données nécessitent de grandes quantités d’eau, ce qui accentue la pression sur les approvisionnements en eau dépendants des précipitations. Répondre à cette demande par le réseau d’eau potable n’est pas viable. L’utilisation d’eau recyclée hautement traitée provenant des installations de traitement existantes ou le captage d’eaux usées dans le réseau d’assainissement constitue une source alternative durable et réduit la demande sur le système d’eau potable. […] Nous estimons actuellement qu’environ 10 % de l’eau utilisée pour le refroidissement sera rejetée dans notre réseau d’assainissement. Cette eau usée concentrée aura probablement une salinité supérieure à la limite acceptable, en particulier dans les installations de récupération des ressources en eau (WRRF) situées à l’intérieur des terres."
                ],
                "source": "Sydney Water. « Data centres and developers ». 26 octobre 2026. Disponible sur : https://www.sydneywater.com.au/build-develop/developing/land-development/data-centres-developers.html (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 6,
                "title": "Note de prévision du gestionnaire de réseau",
                "scale": "E1",
                "actor": "Produit par le gestionnaire de réseau",
                "paragraphs": [
                    "Les gouvernements, les régulateurs et les organismes de marché d’Australie envisagent diverses réformes pour favoriser le raccordement et le fonctionnement efficaces des centres de données, alors que la demande d’électricité augmente. Ces mesures visent à permettre l’intégration de nouveaux centres de données dans le système électrique tout en maintenant la fiabilité, la sécurité et l’accessibilité financière pour les consommateurs. […] Dans le scénario considéré comme le plus probable pour prévoir la demande dans le NEM, le scénario Step Change, la consommation des centres de données devrait tripler pour atteindre environ 15 TWh, soit 7,8 % de la consommation opérationnelle prévue d’ici FY30, et être presque multipliée par sept pour atteindre environ 34 TWh, soit 13 % de la consommation opérationnelle prévue d’ici FY36, avant que sa croissance ne commence à ralentir."
                ],
                "source": "Australian Energy Market Operator (AEMO). « Forecasting growing data centre demand ». s. d. Disponible sur : https://www.aemo.com.au/-/media/files/electricity/nem/planning_and_forecasting/nem_esoo/2026/2026-esoo-data-centre-forecasting-overview.pdf (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 7,
                "title": "Étude d'impact social",
                "scale": "E3",
                "actor": "Déclaré par le promoteur",
                "paragraphs": [
                    "Canberra Data Centres Pty Ltd (CDC) cherche à développer un nouveau centre de données au 105 et au 113 Hollinsworth Road, à Marsden Park. […] Le centre de données comprendra six bâtiments de quatre étages, contenant chacun 24 salles de données, 40 générateurs et des bureaux annexes, pour une consommation électrique totale de 504 mégawatts (MW). En plus du centre de données, le projet prévoit une nouvelle aire de circulation et de stationnement, des voies de circulation, des clôtures de sécurité, des aménagements paysagers, des travaux de terrassement et un poste électrique de 720 MW sur le site. […] On estime que le projet entraînera environ 133 véhicules supplémentaires sur les routes aux heures de pointe."
                ],
                "source": "Astrolabe Group, pour Canberra Data Centres Pty Ltd. « Marsden Park Data Centre: Social Impact Assessment ». s. d. Disponible sur : https://majorprojects.planningportal.nsw.gov.au/prweb/PRRestService/mp/01/getContent?AttachRef=SSD-70889211!20241104T033919.365+GMT (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 8,
                "title": "Contribution d'une collectivité",
                "scale": "E2–E3",
                "actor": "Position d'une collectivité",
                "paragraphs": [
                    "Le territoire municipal de Ryde connaît une concentration particulièrement élevée de centres de données dans le Macquarie Park Innovation Precinct (MPID). Ces installations sont approuvées par le ministre de l’Aménagement du territoire ou son délégué en tant que projets de développement d’importance étatique (SSD), ce qui entraîne une forte concentration. À ce jour, cinq centres de données ont été construits ou approuvés, et sept autres projets sont en attente de décision.",
                    "Cette concentration exerce une pression importante sur les services publics locaux, notamment l’électricité et l’eau, ainsi que sur l’offre de terrains d’emploi stratégiquement importants. C’est une préoccupation majeure, car les centres de données génèrent très peu d’emplois en phase d’exploitation, comparativement aux emplois à forte valeur ajoutée et axés sur l’innovation prévus dans la planification stratégique du Conseil pour le secteur."
                ],
                "source": "City of Ryde Council. « Submission No 41 — Inquiry into Data Centres ». 26 mars 2026. Disponible sur : https://www.parliament.nsw.gov.au/lcdocs/submissions/94939/0041%20City%20of%20Ryde.pdf (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            }
        ]
    },
    {
        "number": 10,
        "zone_id": "chine_nord",
        "title": "Les centres de données : Chine – Pékin / Chine du Nord",
        "subtitle": "ÉTUDE DE CAS 10 · GÉOGRAPHIE, SECONDE · THÈME 1 — SOCIÉTÉS ET ENVIRONNEMENTS : DES ÉQUILIBRES FRAGILES",
        "default_zoom": 7.5,
        "coordinates": [116.47586, 39.79885],
        "documents": [
            {
                "num": 1,
                "title": "Texte réglementaire national",
                "scale": "E1",
                "actor": "Décidé par l'autorité",
                "paragraphs": [
                    "Renforcer le caractère contraignant de la planification de la répartition du projet « les données à l’est, le calcul à l’ouest » ; en principe, aucun nouveau grand ou très grand centre de données ne doit être construit en dehors des nœuds pivots nationaux. Accélérer la concentration des nouvelles capacités de calcul de toutes catégories vers les nœuds pivots nationaux et faire de ces derniers des pôles nationaux de calcul. Les régions doivent utiliser autant que possible les ressources de calcul des nœuds pivots nationaux situés à proximité, et coordonner les approches « calculer à l’est pour les données de l’est », « calculer à l’ouest pour les données de l’ouest » et « les données à l’est, le calcul à l’ouest ». […] Soutenir les régions des nœuds pivots nationaux dans l’utilisation de nouveaux modèles de systèmes électriques tels que « source-réseau-charge-stockage ». Mener des projets pilotes de coordination entre calcul et électricité au sein des nœuds pivots nationaux et entre eux, explorer la participation des énergies renouvelables distribuées aux échanges d’électricité verte, faciliter l’approvisionnement électrique des grappes de centres de données, exploiter pleinement les ressources électriques disponibles pendant les périodes creuses des centres de données et réduire les pertes d’électricité ainsi que les coûts du calcul."
                ],
                "source": "国家发展改革委、国家数据局、中央网信办、工业和信息化部、国家能源局. « Avis de mise en œuvre sur l’approfondissement du projet “les données à l’est, le calcul à l’ouest” et l’accélération de la construction d’un réseau national intégré de capacités de calcul ». 25 décembre 2023. Disponible sur : https://www.gov.cn/zhengce/zhengceku/202401/content_6924596.htm (consulté le 17 décembre 2026). Extrait traduit du chinois."
            },
            {
                "num": 2,
                "title": "Communiqué officiel",
                "scale": "E3",
                "actor": "Déclaré par l'autorité",
                "paragraphs": [
                    "À la différence des chaînes de production des usines traditionnelles, une Token Factory se compose de fermes de serveurs. La capacité de production de la première phase de cette usine peut atteindre 14 000 milliards de tokens par jour. Son objectif à long terme est de produire 100 000 milliards de tokens quotidiennement. […] À l'avenir, elle s'articulera avec des bases d'énergie verte d'autres villes telles que Zhangjiakou et Ulanqab pour construire un cluster de puissance de calcul intégré à la région Beijing-Tianjin-Hebei, faire croître l'envergure de la puissance de calcul et réduire considérablement le seuil d'accès à la puissance de calcul IA pour tous les secteurs."
                ],
                "source": "french.beijing.gov.cn ; source indiquée : compte officiel WeChat « Open Beijing ». « La première usine à tokens de Beijing est officiellement en service ». 16 juin 2026. Disponible sur : https://french.beijing.gov.cn/investinginbeijing/Investmentnews/202606/t20260616_4702213.html (consulté le 17 décembre 2026)."
            },
            {
                "num": 3,
                "title": "Texte réglementaire municipal",
                "scale": "E2",
                "actor": "Décidé par l'autorité",
                "paragraphs": [
                    "Les projets de centres de données doivent faire pleinement usage de l’eau recyclée. Pour les centres de données situés dans le périmètre couvert par le réseau de transport et de distribution d’eau recyclée, les usages non domestiques — tels que le refroidissement des équipements, le refroidissement de la climatisation et l’humidification des salles informatiques — doivent en principe recourir à l’eau recyclée. […] Pour les projets de construction nouvelle ou d’extension, le maître d’ouvrage doit, conformément aux normes applicables telles que les « Exigences relatives aux systèmes de management de l’énergie » (GB/T23331) et la « Norme de configuration des compteurs d’eau des bâtiments » (DB11/T 1768), mettre en place et améliorer les systèmes de management de l’énergie et de gestion des économies d’eau. Les projets dont la consommation annuelle d’énergie atteint au moins 5 000 tonnes équivalent charbon doivent installer un système de surveillance en ligne de la consommation d’énergie, mesurer la valeur PUE conformément aux normes applicables et le connecter à la plateforme de services de surveillance de l’énergie de Beijing."
                ],
                "source": "北京市发展和改革委员会. « Avis de la Commission municipale de développement et de réforme de Beijing relatif à la publication de plusieurs dispositions visant à renforcer l’examen des économies d’énergie des projets de centres de données ». 5 juillet 2023. Disponible sur : https://www.beijing.gov.cn/zhengce/zhengcefagui/202307/t20230706_3156356.html (consulté le 17 décembre 2026). Extrait traduit du chinois."
            },
            {
                "num": 4,
                "title": "Atlas et cartes (projet universitaire)",
                "scale": "E1–E2",
                "actor": "Produit par la recherche",
                "note": "Axe Beijing – Tianjin – Hebei – Zhangjiakou (ETH Zurich, Architecture of Territory).",
                "paragraphs": [
                    "Zhangjiakou est entourée de vastes paysages d’énergies renouvelables, comprenant de grands parcs éoliens, des installations solaires et des centrales hydroélectriques reliés au réseau régional. Ces ressources, associées au climat plus frais de la région et aux terres disponibles, rendent le secteur attractif pour les infrastructures informatiques à forte consommation d’énergie.",
                    "Un élément déterminant est le réseau chinois de transport d’électricité à ultra-haute tension (UHV), qui relie les sites de production d’énergie aux principaux centres urbains de consommation. Des lignes clés, telles que les corridors de transport Zhangbei–Xiong’an et Zhangbei–Shengli, contribuent à acheminer l’électricité dans la région Beijing–Tianjin–Hebei.",
                    "[…] Dans le même temps, plusieurs aspects de ce développement restent difficiles à mesurer. Les données fiables sur les bénéfices, les effets sur l’emploi ou les parts de marché des principaux fournisseurs de services cloud sont limitées. Les analyses critiques soulignent plutôt les coûts environnementaux et territoriaux potentiels, notamment le stress hydrique dans une région déjà aride et les cas où le développement des centres de données a entraîné des expropriations foncières et des déplacements de population."
                ],
                "source": "Luis Berka, Mika John et Giovanny Flores Soto ; Architecture of Territory, ETH Zurich. « Architecture of Territory | Beijing-Zhangjiakou, CN — The Production of Cloud ». printemps 2026. Disponible sur : https://www.topalovic.arch.ethz.ch/courses/student-projects/fs26-beijing-zhangjiakou-cn (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 5,
                "title": "Rapport international",
                "scale": "E0",
                "actor": "Produit par une institution",
                "paragraphs": [
                    "Les centres de données représentaient environ 1,5 % de la consommation mondiale d’électricité en 2024, soit 415 térawattheures (TWh). Les États-Unis représentaient la plus grande part de la consommation mondiale d’électricité des centres de données en 2024 (45 %), suivis par la Chine (25 %) et l’Europe (15 %). À l’échelle mondiale, la consommation d’électricité des centres de données a augmenté d’environ 12 % par an depuis 2017, soit plus de quatre fois plus vite que le rythme de la consommation totale d’électricité. Les centres de données dédiés à l’IA peuvent consommer autant d’électricité que des usines à forte consommation d’énergie, comme les fonderies d’aluminium, mais ils sont beaucoup plus concentrés géographiquement. Près de la moitié de la capacité des centres de données aux États-Unis se trouve dans cinq grands pôles régionaux. Le secteur représente une part importante de la consommation d’électricité sur les marchés locaux. […] Le nucléaire contribue à peu près autant de production supplémentaire pour répondre à la demande des centres de données, notamment en Chine, au Japon et aux États-Unis."
                ],
                "source": "Agence internationale de l’énergie (IEA). « Energy and AI — Executive summary ». 2025. Disponible sur : https://www.iea.org/reports/energy-and-ai/executive-summary (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 6,
                "title": "Récit de terrain",
                "scale": "E3",
                "actor": "Rapporté par un chercheur",
                "paragraphs": [
                    "Selon un récent rapport de Xinhua, les centres de données de Zhangjiakou ont consommé 1,859 milliard de kWh, en hausse de 43,47 % sur un an — l’« électricité verte » représentait 574 millions de kWh, soit environ 30 %. […] « Les centres de données n’ont pas eu beaucoup de retombées économiques. Ils emploient quelques habitants, mais surtout à des postes peu qualifiés — technicien ou agent de sécurité. La plupart des ingénieurs sont diplômés d’universités situées ailleurs, ou à Pékin. » […] L’eau est également nécessaire pour refroidir les centres de données. Le pôle de centres de données de Zhangjiakou se trouve dans une région aride, même si celui de Huailai est proche du réservoir de Guanting. Mais, selon des échanges avec des villageois de la région, l’eau utilisée pour refroidir les centres de données doit être prélevée dans les eaux souterraines, et non dans le réservoir. Cela signifie que les besoins en refroidissement des centres de données pourraient aggraver l’épuisement des nappes phréatiques, qui constitue déjà un problème important dans le nord de la Chine."
                ],
                "source": "Andrew Stokols. « China’s Data Center Boom: a view from Zhangjiakou ». 17 novembre 2025. Disponible sur : https://sinocities.org/p/chinas-data-center-boom-a-view-from (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 7,
                "title": "Rapport d'ONG",
                "scale": "E1",
                "actor": "Position d'association",
                "paragraphs": [
                    "Les centres de données, en particulier ceux consacrés à l’intelligence artificielle (IA), continuent de se développer rapidement. En 2025, les centres informatiques chinois ont consommé 170 milliards de kWh d’électricité et devraient en consommer environ 800 milliards de kWh d’ici 2030, soit environ 6 % de la consommation totale d’électricité du pays. […] En avril 2026, la Commission nationale du développement et de la réforme (NDRC), l’Administration nationale de l’énergie (NEA), le ministère de l’Industrie et des Technologies de l’information (MIIT) et l’Administration nationale des données ont conjointement publié le « Plan d’action pour promouvoir l’autonomisation mutuelle de l’intelligence artificielle et de l’énergie ». Le Plan d’action encourage les centres de données et les installations informatiques à augmenter continuellement la proportion d’électricité verte, à améliorer l’efficacité énergétique, à renforcer la gestion des économies d’énergie et de la réduction des émissions de carbone, et met en avant le soutien politique au raccordement direct à l’électricité verte."
                ],
                "source": "Greenpeace East Asia. « Clean Cloud 2026: Tracking Renewable Energy Use in China’s Tech Industry ». septembre 2026. Disponible sur : https://www.greenpeace.org/static/planet4-eastasia-stateless/2026/09/d00f7edd-clean-cloud-2026-english-briefing.pdf (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            },
            {
                "num": 8,
                "title": "Rapport sur l'eau",
                "scale": "E1",
                "actor": "Produit par un centre d'étude",
                "paragraphs": [
                    "Le rapport révèle que les 4,3 millions de racks de centres de données en Chine consomment aujourd’hui environ 1,3 milliard de m³ d’eau ; mais la croissance des centres de données pourrait plus que doubler cette consommation, qui dépasserait alors 3 milliards de m³ d’ici 2030. Cela exercera une pression sur des ressources en eau déjà mises à rude épreuve, d’autant que l’essor de l’IA générative et des chatbots pourrait entraîner une hausse spectaculaire de la consommation d’eau, multipliée par 20. […] Les analyses de CWR montrent qu’au moins 41 % des racks de centres de données du pays se trouvent dans des régions très exposées à la sécheresse et qu’au moins 28 % sont situés dans des zones très exposées aux inondations ; au moins un cinquième est très exposé aux deux risques. Mais les menaces ne concernent pas seulement l’eau douce : « 56 % des racks de centres de données chinois se trouvent dans des régions côtières vulnérables aux ondes de tempête et à l’élévation du niveau de la mer », a ajouté le Dr Low."
                ],
                "source": "CWR. « China ICT running dry? The rise of AI & climate risks amplify existing water risks faced by thirsty data centres ». 24 avril 2024. Disponible sur : https://cwrrr.org/resources/analysis-reviews/china-ict-running-dry-the-rise-of-ai-climate-risks-amplify-existing-water-risks-faced-by-thirsty-data-centres/ (consulté le 17 décembre 2026). Extrait traduit de l'anglais."
            }
        ]
    }
]


if __name__ == "__main__":
    repo_root = Path(__file__).resolve().parents[2]
    export_case_studies(CASE_STUDIES_PART2, repo_root / "web" / "public" / "case-studies")
