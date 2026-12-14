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
