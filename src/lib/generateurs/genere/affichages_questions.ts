// FICHIER GÉNÉRÉ par lockhaccp/scripts/pms/synchroniser_vitrine.ts — ne pas modifier.
// Questions du générateur d'affichages obligatoires (spec du 14/12/2026, §5.2).
// Étape 1 = choix du métier, étape 6 = récapitulatif, étape 7 = coordonnées.
// Les questions communes au PMS (modes de vente, alcool, effectif) gardent le même
// identifiant : le site les pré-remplit depuis le profil du visiteur.
import type { Condition, MetierId, Question } from "../../pms/genere/types";
import { ALLERGENES } from "./allergenes";

const TOUJOURS: Condition = { toujours: true };
export const RESTAURATION: MetierId[] = ["restauration_commerciale", "traiteur", "restauration_collective"];
/** Métiers qui peuvent servir à consommer sur place (prix, eau, terrasse). */
export const SUR_PLACE_POSSIBLE: MetierId[] = [
  "restauration_commerciale",
  "traiteur",
  "boulangerie_patisserie",
  "glacier_chocolatier",
  "epicerie_primeur",
  "cremerie_fromagerie",
];
/** Métiers susceptibles de vendre de l'alcool. */
export const ALCOOL_POSSIBLE: MetierId[] = [
  "restauration_commerciale",
  "traiteur",
  "epicerie_primeur",
  "cremerie_fromagerie",
  "boulangerie_patisserie",
  "boucherie_charcuterie",
];
const AVEC_SALARIES: Condition = { question: "personnel.effectif", superieurA: 0 };
const SUR_PLACE: Condition = { question: "activite.modes_vente", contient: "sur_place" };

export const ETAPES_AFFICHAGES = [
  { titre: "Votre métier", sousTitre: "Seuls les affichages qui vous concernent seront préparés." },
  { titre: "Votre établissement", sousTitre: "Vente sur place, à emporter, alcool." },
  { titre: "Votre carte", sousTitre: "Origine des viandes et tableau des allergènes, déjà remplis." },
  { titre: "Prix et paiement", sousTitre: "Ce que vos clients doivent savoir avant de payer." },
  { titre: "Vos salariés", sousTitre: "Les affichages obligatoires dès le premier salarié." },
  { titre: "Récapitulatif", sousTitre: "Vérifiez la liste de vos affichages." },
  { titre: "Vos coordonnées", sousTitre: "Nous vous envoyons votre pack d'affiches par e-mail." },
];

/** Conventions collectives les plus courantes dans l'alimentaire (numéro IDCC). */
export const CONVENTIONS: { valeur: string; libelle: string }[] = [
  { valeur: "1979", libelle: "Hôtels, cafés, restaurants (HCR) — IDCC 1979" },
  { valeur: "1501", libelle: "Restauration rapide — IDCC 1501" },
  { valeur: "1266", libelle: "Restauration collective — IDCC 1266" },
  { valeur: "843", libelle: "Boulangerie-pâtisserie artisanale — IDCC 843" },
  { valeur: "1267", libelle: "Pâtisserie — IDCC 1267" },
  { valeur: "992", libelle: "Boucherie, boucherie-charcuterie — IDCC 992" },
  { valeur: "953", libelle: "Charcuterie de détail — IDCC 953" },
  { valeur: "1505", libelle: "Commerce de détail de fruits et légumes, épicerie, produits laitiers — IDCC 1505" },
  { valeur: "2216", libelle: "Commerce de détail et de gros à prédominance alimentaire — IDCC 2216" },
  { valeur: "1286", libelle: "Détaillants en chocolaterie, confiserie — IDCC 1286" },
  { valeur: "1504", libelle: "Poissonnerie — IDCC 1504" },
  { valeur: "autre", libelle: "Une autre convention" },
];

export const LICENCES: { valeur: string; libelle: string }[] = [
  { valeur: "petite_restaurant", libelle: "Petite licence restaurant (boissons des groupes 1 et 3 avec les repas)" },
  { valeur: "restaurant", libelle: "Licence restaurant (toutes boissons avec les repas)" },
  { valeur: "licence_3", libelle: "Licence de 3e catégorie (licence III)" },
  { valeur: "licence_4", libelle: "Licence de 4e catégorie (licence IV)" },
  { valeur: "petite_emporter", libelle: "Petite licence à emporter" },
  { valeur: "emporter", libelle: "Licence à emporter" },
];

const VIANDES = [
  { valeur: "boeuf", libelle: "Bœuf ou veau" },
  { valeur: "porc", libelle: "Porc" },
  { valeur: "volaille", libelle: "Volaille" },
  { valeur: "agneau", libelle: "Agneau ou mouton" },
];

const origine = (valeur: string, libelle: string): Question => ({
  id: `viandes.origine_${valeur}`,
  etape: 3,
  texte: `Origine de votre ${libelle.toLowerCase()}`,
  aide: "Le pays où l'animal est né, a été élevé et abattu. Laissez vide pour le compléter à la main sur l'affiche.",
  exemple: "France",
  type: "texte",
  metiers: RESTAURATION,
  condition: { question: "viandes.servies", contient: valeur },
  obligatoire: false,
});

export const QUESTIONS_AFFICHAGES: Question[] = [
  // ─── Étape 2 : votre établissement ──────────────────────────────────────
  {
    id: "activite.modes_vente",
    etape: 2,
    texte: "Comment vos clients reçoivent-ils vos produits ?",
    type: "choix_multiple",
    options: [
      { valeur: "sur_place", libelle: "Sur place" },
      { valeur: "emporter", libelle: "À emporter" },
      { valeur: "livraison", libelle: "Livraison" },
    ],
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: true,
  },
  {
    id: "activite.terrasse",
    etape: 2,
    texte: "Avez-vous une terrasse ?",
    type: "oui_non",
    metiers: SUR_PLACE_POSSIBLE,
    condition: SUR_PLACE,
    obligatoire: true,
  },
  {
    id: "activite.alcool",
    etape: 2,
    texte: "Servez-vous ou vendez-vous des boissons alcoolisées ?",
    type: "oui_non",
    metiers: ALCOOL_POSSIBLE,
    condition: TOUJOURS,
    obligatoire: true,
  },
  {
    id: "activite.alcool_vente",
    etape: 2,
    texte: "Comment vendez-vous l'alcool ?",
    type: "choix_multiple",
    options: [
      { valeur: "sur_place", libelle: "À consommer sur place" },
      { valeur: "emporter", libelle: "À emporter" },
    ],
    metiers: ALCOOL_POSSIBLE,
    condition: { question: "activite.alcool", egal: true },
    obligatoire: true,
  },
  {
    id: "activite.licence",
    etape: 2,
    texte: "Quelle licence avez-vous ?",
    aide: "Elle figure sur le récépissé de déclaration remis par la mairie.",
    type: "choix_unique",
    options: LICENCES,
    metiers: ALCOOL_POSSIBLE,
    condition: { question: "activite.alcool", egal: true },
    obligatoire: false,
  },

  // ─── Étape 3 : votre carte ──────────────────────────────────────────────
  {
    id: "viandes.servies",
    etape: 3,
    texte: "Quelles viandes servez-vous ?",
    aide: "Crues ou cuisinées, y compris dans vos plats (burger, bolognaise, blanquette…). Ne cochez rien si vous n'en servez pas.",
    type: "choix_multiple",
    options: VIANDES,
    metiers: RESTAURATION,
    condition: TOUJOURS,
    obligatoire: false,
  },
  ...VIANDES.map((v) => origine(v.valeur, v.libelle)),
  {
    id: "viandes.preparations_achetees",
    etape: 3,
    texte: "Servez-vous des produits à base de viande achetés prêts ?",
    aide: "Saucisses, merguez, nuggets, cordons bleus, lasagnes, raviolis, jambon cuit…",
    type: "oui_non",
    metiers: RESTAURATION,
    condition: TOUJOURS,
    obligatoire: true,
  },
  {
    id: "carte.plats",
    etape: 3,
    texte: "Vos plats et leurs allergènes",
    aide:
      "Ajoutez vos plats et cochez les allergènes de chacun : votre tableau des allergènes sortira déjà rempli. " +
      "Vous pouvez passer cette question : vous recevrez alors un tableau vierge à remplir à la main.",
    type: "liste_plats",
    options: ALLERGENES,
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: false,
  },
  {
    id: "carte.fait_maison",
    etape: 3,
    texte: "Utilisez-vous la mention « fait maison » ?",
    type: "choix_unique",
    options: [
      { valeur: "non", libelle: "Non" },
      { valeur: "certains", libelle: "Oui, pour certains plats" },
      { valeur: "tous", libelle: "Oui, tous mes plats sont faits maison" },
    ],
    metiers: ["restauration_commerciale", "traiteur"],
    condition: TOUJOURS,
    obligatoire: true,
  },

  // ─── Étape 4 : prix et paiement ─────────────────────────────────────────
  {
    id: "paiement.carte",
    etape: 4,
    texte: "Acceptez-vous la carte bancaire ?",
    type: "choix_unique",
    options: [
      { valeur: "oui", libelle: "Oui, sans minimum" },
      { valeur: "minimum", libelle: "Oui, à partir d'un montant minimum" },
      { valeur: "non", libelle: "Non" },
    ],
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: true,
  },
  {
    id: "paiement.carte_minimum",
    etape: 4,
    texte: "Montant minimum pour payer par carte (en euros)",
    type: "nombre",
    metiers: "tous",
    condition: { question: "paiement.carte", egal: "minimum" },
    obligatoire: true,
  },
  {
    id: "paiement.cheques",
    etape: 4,
    texte: "Acceptez-vous les chèques ?",
    type: "oui_non",
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: true,
  },
  {
    id: "consommation.mediateur",
    etape: 4,
    texte: "Nom de votre médiateur de la consommation",
    aide:
      "Tout commerçant doit adhérer à un médiateur et en afficher les coordonnées. Laissez vide si vous ne le " +
      "connaissez pas encore : l'affiche aura des lignes à compléter.",
    exemple: "Médiateur du commerce coopératif et associé",
    type: "texte",
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: false,
  },
  {
    id: "consommation.mediateur_site",
    etape: 4,
    texte: "Site internet du médiateur",
    exemple: "www.mcca-mediation.fr",
    type: "texte",
    metiers: "tous",
    condition: { question: "consommation.mediateur", nonVide: true },
    obligatoire: false,
  },

  // ─── Étape 5 : vos salariés ─────────────────────────────────────────────
  {
    id: "personnel.effectif",
    etape: 5,
    texte: "Combien de salariés avez-vous ?",
    aide: "Indiquez 0 si vous travaillez seul : aucun affichage « employeur » n'est alors obligatoire.",
    type: "nombre",
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: true,
  },
  {
    id: "salaries.convention",
    etape: 5,
    texte: "Quelle convention collective appliquez-vous ?",
    aide: "Elle figure sur les bulletins de paie de vos salariés.",
    type: "choix_unique",
    options: CONVENTIONS,
    metiers: "tous",
    condition: AVEC_SALARIES,
    obligatoire: true,
  },
  {
    id: "salaries.convention_autre",
    etape: 5,
    texte: "Intitulé et numéro IDCC de votre convention",
    type: "texte",
    metiers: "tous",
    condition: { question: "salaries.convention", egal: "autre" },
    obligatoire: false,
  },
  {
    id: "salaries.horaires",
    etape: 5,
    texte: "Horaires collectifs de travail",
    aide: "Début et fin de chaque période de travail, et la pause. Laissez vide pour les écrire à la main.",
    exemple: "10 h – 15 h et 18 h 30 – 23 h, pause de 15 h à 18 h 30",
    type: "texte",
    metiers: "tous",
    condition: AVEC_SALARIES,
    obligatoire: false,
  },
  {
    id: "salaries.repos",
    etape: 5,
    texte: "Jours de repos hebdomadaire collectifs",
    aide: "Le ou les jours où l'établissement est fermé pour tout le personnel. Ne cochez rien si le repos est par roulement.",
    type: "jours",
    metiers: "tous",
    condition: AVEC_SALARIES,
    obligatoire: false,
  },
  {
    id: "salaries.inspection",
    etape: 5,
    texte: "Coordonnées de votre inspection du travail",
    aide: "Adresse et téléphone. Laissez vide pour les compléter à la main (annuaire sur travail-emploi.gouv.fr).",
    type: "texte",
    metiers: "tous",
    condition: AVEC_SALARIES,
    obligatoire: false,
  },
  {
    id: "salaries.sante_travail",
    etape: 5,
    texte: "Coordonnées de votre service de santé au travail",
    aide: "Nom, adresse et téléphone. Laissez vide pour les compléter à la main.",
    type: "texte",
    metiers: "tous",
    condition: AVEC_SALARIES,
    obligatoire: false,
  },

  // ─── Étape 7 : vos coordonnées ──────────────────────────────────────────
  ...([
    ["coordonnees.nom", "Nom de l'établissement", undefined],
    ["coordonnees.adresse", "Adresse", undefined],
    ["coordonnees.code_postal", "Code postal", undefined],
    ["coordonnees.ville", "Ville", undefined],
    ["coordonnees.telephone", "Téléphone", undefined],
    ["coordonnees.email", "Adresse e-mail", "Nous vous y envoyons votre pack d'affiches."],
  ] as const).map(([id, texte, aide]): Question => ({
    id,
    etape: 7,
    texte,
    ...(aide ? { aide } : {}),
    type: "texte",
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: true,
  })),
  {
    id: "coordonnees.consentement",
    etape: 7,
    texte: "J'accepte que LockHACCP me contacte par e-mail ou par téléphone au sujet de mes documents et de l'application.",
    type: "oui_non",
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: true,
  },
];
