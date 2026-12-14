// FICHIER GÉNÉRÉ par lockhaccp/scripts/pms/synchroniser_vitrine.ts — ne pas modifier.
import type { Condition, MetierId } from "../../pms/genere/types";

export interface AffichagePublic {
  id: string;
  titre: string;
  public: "clients" | "personnel";
  obligatoire: boolean;
  metiers: MetierId[] | "tous";
  condition: Condition;
  ouAfficher: string;
  reference: string;
  lien: string;
}

export const AFFICHAGES_PUBLICS: AffichagePublic[] = [
  {
    "id": "affiche.allergenes",
    "titre": "Tableau des allergènes",
    "public": "clients",
    "obligatoire": true,
    "metiers": "tous",
    "condition": {
      "toujours": true
    },
    "ouAfficher": "Le tableau doit être tenu à jour et consultable par le client directement, sans avoir à le demander. Ajoutez chaque nouveau plat à la main ou refaites le pack.",
    "reference": "Code de la consommation, art. R. 412-12 à R. 412-16 ; règlement (UE) n° 1169/2011, art. 9, 44 et annexe II",
    "lien": "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006069565/LEGISCTA000032807848/"
  },
  {
    "id": "affiche.origine_viandes",
    "titre": "Origine de nos viandes",
    "public": "clients",
    "obligatoire": true,
    "metiers": [
      "restauration_commerciale",
      "traiteur",
      "restauration_collective"
    ],
    "condition": {
      "unDe": [
        {
          "question": "viandes.servies",
          "nonVide": true
        },
        {
          "question": "viandes.preparations_achetees",
          "egal": true
        }
      ]
    },
    "ouAfficher": "« Origine : France » (ou un autre pays) suffit si la naissance, l'élevage et l'abattage ont eu lieu dans ce pays ; sinon « Né et élevé : … », « Abattu : … ». L'information peut aussi figurer sur la carte.",
    "reference": "Code de la consommation, art. L412-9 ; décret n° 2002-1465 du 17 décembre 2002 modifié (décrets n° 2022-65, n° 2024-171 et n° 2025-141)",
    "lien": "https://www.legifrance.gouv.fr/loda/id/JORFTEXT000000411003"
  },
  {
    "id": "affiche.eau_gratuite",
    "titre": "Eau potable gratuite",
    "public": "clients",
    "obligatoire": true,
    "metiers": [
      "restauration_commerciale",
      "traiteur"
    ],
    "condition": {
      "question": "activite.modes_vente",
      "contient": "sur_place"
    },
    "ouAfficher": "L'information peut figurer sur la carte ou sur un affichage visible. L'eau est servie fraîche ou tempérée, aux clients qui consomment sur place.",
    "reference": "Code de l'environnement, art. L541-15-10",
    "lien": "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000043974900"
  },
  {
    "id": "affiche.espace_sans_tabac",
    "titre": "Espace sans tabac",
    "public": "clients",
    "obligatoire": true,
    "metiers": "tous",
    "condition": {
      "toujours": true
    },
    "ouAfficher": "Trois emplacements : visible de l'extérieur, à chaque entrée, et à l'intérieur de la salle, à hauteur des yeux (1,50 m à 1,80 m), format 21 × 30 cm au moins.",
    "reference": "Code de la santé publique, art. R3512-2 à R3512-9 (signalisation : art. R3512-7)",
    "lien": "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033045289"
  },
  {
    "id": "affiche.protection_mineurs_alcool",
    "titre": "Protection des mineurs et répression de l'ivresse publique (modèle officiel)",
    "public": "clients",
    "obligatoire": true,
    "metiers": [
      "restauration_commerciale",
      "traiteur",
      "epicerie_primeur",
      "cremerie_fromagerie",
      "boulangerie_patisserie",
      "boucherie_charcuterie"
    ],
    "condition": {
      "question": "activite.alcool",
      "egal": true
    },
    "ouAfficher": "Modèle officiel de l'arrêté du 17 octobre 2016, reproduit tel quel : « consommation sur place » (près de l'entrée ou du comptoir) et/ou « vente à emporter » (près des rayons d'alcool et des caisses), selon vos réponses.",
    "reference": "Code de la santé publique, art. L3342-4 ; arrêté du 17 octobre 2016 fixant les modèles et lieux d'apposition",
    "lien": "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000020895228/"
  },
  {
    "id": "affiche.mediateur",
    "titre": "Médiateur de la consommation",
    "public": "clients",
    "obligatoire": true,
    "metiers": "tous",
    "condition": {
      "toujours": true
    },
    "ouAfficher": "Nom, adresse postale et site internet du médiateur, de façon visible (site, documents commerciaux, ou à défaut affichage). Le consommateur doit d'abord avoir adressé une réclamation écrite à l'établissement.",
    "reference": "Code de la consommation, art. L612-1, L616-1 et R616-1",
    "lien": "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032808378"
  },
  {
    "id": "affiche.moyens_paiement",
    "titre": "Moyens de paiement",
    "public": "clients",
    "obligatoire": true,
    "metiers": "tous",
    "condition": {
      "unDe": [
        {
          "non": {
            "question": "paiement.carte",
            "egal": "oui"
          }
        },
        {
          "question": "paiement.cheques",
          "egal": false
        }
      ]
    },
    "ouAfficher": "Un refus du chèque ou de la carte, ou un montant minimum, doit être affiché (au niveau de la caisse) et figurer dans les conditions générales de vente. Les espèces doivent être acceptées.",
    "reference": "Code monétaire et financier, art. L112-5 à L112-8 ; Code de la consommation, art. L131-5 (sanction)",
    "lien": "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032227132/"
  },
  {
    "id": "affiche.fait_maison",
    "titre": "Fait maison",
    "public": "clients",
    "obligatoire": true,
    "metiers": [
      "restauration_commerciale",
      "traiteur"
    ],
    "condition": {
      "unDe": [
        {
          "question": "carte.fait_maison",
          "egal": "certains"
        },
        {
          "question": "carte.fait_maison",
          "egal": "tous"
        }
      ]
    },
    "ouAfficher": "Si tous les plats sont faits maison, une mention visible suffit ; sinon le logo officiel figure à côté de chaque plat concerné sur la carte. Le logo officiel n'est pas reproduit ici (téléchargeable sur economie.gouv.fr).",
    "reference": "Code de la consommation, art. L122-19 à L122-21 ; décret n° 2015-505 du 6 mai 2015 et arrêté du 6 mai 2015 (logo)",
    "lien": "https://entreprendre.service-public.gouv.fr/vosdroits/F32212"
  },
  {
    "id": "affiche.origine_viande_boucherie",
    "titre": "Étiquettes viande bovine",
    "public": "clients",
    "obligatoire": true,
    "metiers": [
      "boucherie_charcuterie"
    ],
    "condition": {
      "toujours": true
    },
    "ouAfficher": "Une étiquette par viande bovine exposée. « Origine : pays » remplace Né / Élevé / Abattu seulement si les trois étapes ont eu lieu dans le même pays.",
    "reference": "Règlement (CE) n° 1760/2000, art. 13 (étiquetage de la viande bovine)",
    "lien": "https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:32000R1760"
  },
  {
    "id": "affiche.prix_commerce",
    "titre": "Étiquettes de prix",
    "public": "clients",
    "obligatoire": true,
    "metiers": [
      "boulangerie_patisserie",
      "boucherie_charcuterie",
      "poissonnerie",
      "cremerie_fromagerie",
      "epicerie_primeur",
      "glacier_chocolatier"
    ],
    "condition": {
      "toujours": true
    },
    "ouAfficher": "Chaque produit exposé à la vente porte son prix TTC en euros, par étiquette, marquage ou écriteau.",
    "reference": "Arrêté du 3 décembre 1987 relatif à l'information du consommateur sur les prix",
    "lien": "https://www.legifrance.gouv.fr/loda/id/LEGITEXT000006057893/"
  },
  {
    "id": "affiche.produits_peche",
    "titre": "Étiquettes produits de la mer",
    "public": "clients",
    "obligatoire": true,
    "metiers": [
      "poissonnerie"
    ],
    "condition": {
      "toujours": true
    },
    "ouAfficher": "Une étiquette par produit exposé ; rayer les mentions inutiles.",
    "reference": "Règlement (UE) n° 1379/2013, art. 35 et 38",
    "lien": "https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:32013R1379"
  },
  {
    "id": "affiche.origine_fruits_legumes",
    "titre": "Pancartes fruits et légumes",
    "public": "clients",
    "obligatoire": true,
    "metiers": [
      "epicerie_primeur"
    ],
    "condition": {
      "toujours": true
    },
    "ouAfficher": "Pour les fruits et légumes frais vendus en vrac. Variété, catégorie et calibre : seulement pour les produits soumis à une norme spécifique de commercialisation.",
    "reference": "Règlement délégué (UE) 2023/2429 (normes de commercialisation), applicable depuis le 1er janvier 2025",
    "lien": "https://eur-lex.europa.eu/legal-content/fr/ALL/?uri=CELEX%3A32023R2429"
  },
  {
    "id": "affiche.egalim",
    "titre": "Ce que contiennent nos repas (EGalim)",
    "public": "clients",
    "obligatoire": true,
    "metiers": [
      "restauration_collective"
    ],
    "condition": {
      "toujours": true
    },
    "ouAfficher": "Affichage permanent à l'entrée du restaurant, mis à jour au moins une fois par an, et communiqué aussi une fois par an par voie électronique.",
    "reference": "Code rural et de la pêche maritime, art. L230-5-3",
    "lien": "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000037549803"
  },
  {
    "id": "affiche.employeur_inspection_travail",
    "titre": "Inspection du travail",
    "public": "personnel",
    "obligatoire": true,
    "metiers": "tous",
    "condition": {
      "question": "personnel.effectif",
      "superieurA": 0
    },
    "ouAfficher": "",
    "reference": "Code du travail, art. D4711-1",
    "lien": "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000018527636"
  },
  {
    "id": "affiche.employeur_medecine_travail",
    "titre": "Service de santé au travail",
    "public": "personnel",
    "obligatoire": true,
    "metiers": "tous",
    "condition": {
      "question": "personnel.effectif",
      "superieurA": 0
    },
    "ouAfficher": "",
    "reference": "Code du travail, art. D4711-1",
    "lien": "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000018527636"
  },
  {
    "id": "affiche.urgences_incendie",
    "titre": "Consignes de sécurité incendie et numéros d'urgence",
    "public": "personnel",
    "obligatoire": true,
    "metiers": "tous",
    "condition": {
      "question": "personnel.effectif",
      "superieurA": 0
    },
    "ouAfficher": "La consigne indique le matériel d'extinction et de secours, les personnes chargées de le mettre en œuvre et de diriger l'évacuation, et les moyens d'alerter les pompiers. Pictogrammes conformes à la norme NF EN ISO 7010. Faites faire un exercice d'évacuation tous les six mois si la consigne est obligatoire pour vous.",
    "reference": "Code du travail, art. R4227-34 à R4227-41 ; art. D4711-1",
    "lien": "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006072050/LEGISCTA000018489151"
  },
  {
    "id": "affiche.employeur_convention_collective",
    "titre": "Convention collective applicable",
    "public": "personnel",
    "obligatoire": true,
    "metiers": "tous",
    "condition": {
      "question": "personnel.effectif",
      "superieurA": 0
    },
    "ouAfficher": "La loi impose une information « par tout moyen » ; l'affichage est le moyen le plus courant.",
    "reference": "Code du travail, art. R2262-1 à R2262-5",
    "lien": "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033292505"
  },
  {
    "id": "affiche.horaires_collectifs",
    "titre": "Horaires collectifs et repos hebdomadaire",
    "public": "personnel",
    "obligatoire": true,
    "metiers": "tous",
    "condition": {
      "question": "personnel.effectif",
      "superieurA": 0
    },
    "ouAfficher": "L'horaire collectif, daté et signé, est affiché et envoyé à l'inspection du travail avant sa mise en service. Si vos salariés ont des horaires individuels, tenez un décompte de la durée du travail à la place.",
    "reference": "Code du travail, art. L3171-1, D3171-1 à D3171-7 ; repos hebdomadaire : art. R3172-1 à R3172-9",
    "lien": "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006072050/LEGISCTA000018487070"
  },
  {
    "id": "affiche.conges_payes",
    "titre": "Congés payés",
    "public": "personnel",
    "obligatoire": true,
    "metiers": "tous",
    "condition": {
      "question": "personnel.effectif",
      "superieurA": 0
    },
    "ouAfficher": "La période de prise des congés est portée à la connaissance des salariés au moins deux mois avant son ouverture ; l'ordre des départs est communiqué à chacun au moins un mois avant son départ.",
    "reference": "Code du travail, art. D3141-5 et D3141-6",
    "lien": "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006072050/LEGISCTA000033510137"
  },
  {
    "id": "affiche.harcelement",
    "titre": "Harcèlement moral et sexuel",
    "public": "personnel",
    "obligatoire": true,
    "metiers": "tous",
    "condition": {
      "question": "personnel.effectif",
      "superieurA": 0
    },
    "ouAfficher": "Information « par tout moyen » dans les lieux de travail et à la porte des locaux où se fait l'embauche. À partir de 11 salariés, ajouter le référent harcèlement désigné par le CSE.",
    "reference": "Code du travail, art. L1152-4, L1153-5 et D1151-1 ; Code pénal, art. 222-33 et 222-33-2",
    "lien": "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000038025995"
  },
  {
    "id": "affiche.discriminations",
    "titre": "Lutte contre les discriminations",
    "public": "personnel",
    "obligatoire": true,
    "metiers": "tous",
    "condition": {
      "question": "personnel.effectif",
      "superieurA": 0
    },
    "ouAfficher": "Information « par tout moyen » dans les lieux de travail et à la porte des locaux où se fait l'embauche.",
    "reference": "Code du travail, art. L1142-6 ; Code pénal, art. 225-1 à 225-4",
    "lien": "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006070719/LEGISCTA000006165298"
  },
  {
    "id": "affiche.egalite_remuneration",
    "titre": "Égalité de rémunération entre les femmes et les hommes",
    "public": "personnel",
    "obligatoire": true,
    "metiers": "tous",
    "condition": {
      "question": "personnel.effectif",
      "superieurA": 0
    },
    "ouAfficher": "Information « par tout moyen » des salariés et des candidats à l'embauche.",
    "reference": "Code du travail, art. L3221-1 à L3221-7 et R3221-2",
    "lien": "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033292519/"
  },
  {
    "id": "affiche.interdiction_vapoter",
    "titre": "Interdiction de vapoter",
    "public": "personnel",
    "obligatoire": true,
    "metiers": "tous",
    "condition": {
      "question": "personnel.effectif",
      "superieurA": 0
    },
    "ouAfficher": "Concerne les locaux de travail réservés au personnel (cuisine, réserve, vestiaire, bureau) ; la salle ouverte au public n'est pas visée par cette interdiction.",
    "reference": "Code de la santé publique, art. L3513-6, R3513-2 et R3513-3",
    "lien": "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006072665/LEGISCTA000033045566/"
  },
  {
    "id": "affiche.duerp",
    "titre": "Où consulter le document unique",
    "public": "personnel",
    "obligatoire": true,
    "metiers": "tous",
    "condition": {
      "question": "personnel.effectif",
      "superieurA": 0
    },
    "ouAfficher": "Le DUERP n'est pas affiché : ce sont les modalités pour le consulter qui le sont. Notre générateur de DUERP (lockhaccp.fr/duerp-restaurant) le prépare gratuitement.",
    "reference": "Code du travail, art. R4121-4",
    "lien": "https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006072050/LEGISCTA000023793886"
  },
  {
    "id": "affiche.lavage_mains",
    "titre": "Lavage des mains",
    "public": "personnel",
    "obligatoire": false,
    "metiers": "tous",
    "condition": {
      "toujours": true
    },
    "ouAfficher": "",
    "reference": "Règlement (CE) n° 852/2004, annexe II, chapitre VIII (hygiène personnelle) ; GBPH",
    "lien": "https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:32004R0852"
  }
];
