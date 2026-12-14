// FICHIER GÉNÉRÉ par lockhaccp/scripts/pms/synchroniser_vitrine.ts — ne pas modifier.
// Questions du générateur de DUERP (spec du 14/12/2026, §7.2). Copiées vers le
// site par scripts/pms/synchroniser_vitrine.ts : aucun import hors ../pms/types.ts.
// Étape 1 = métier, 7 = récapitulatif (site), 8 = coordonnées. L'effectif garde
// l'identifiant du PMS et des affichages : le site le reprend du profil.
import type { Condition, MetierId, Question } from "../../pms/genere/types";

const TOUJOURS: Condition = { toujours: true };

export const ETAPES_DUERP = [
  { titre: "Votre métier", sousTitre: "Les risques proposés seront ceux de votre activité." },
  { titre: "Votre équipe", sousTitre: "Effectif, horaires et travail isolé." },
  { titre: "Vos espaces de travail", sousTitre: "Votre document unique aura une partie par espace." },
  { titre: "Vos équipements", sousTitre: "Pour ne retenir que les risques qui vous concernent." },
  { titre: "Ce qui est déjà en place", sousTitre: "Vos mesures de prévention apparaîtront dans le document." },
  { titre: "Accès au document", sousTitre: "Pour l'affiche qui indique où le consulter." },
  { titre: "Récapitulatif", sousTitre: "Vérifiez le contenu de votre document unique." },
  { titre: "Vos coordonnées", sousTitre: "Nous vous envoyons votre document unique par e-mail." },
];

/** Espaces de travail (unités de travail du DUERP). */
export const UNITES: { valeur: string; libelle: string }[] = [
  { valeur: "cuisine", libelle: "Cuisine" },
  { valeur: "laboratoire", libelle: "Laboratoire / atelier de fabrication" },
  { valeur: "plonge", libelle: "Plonge" },
  { valeur: "salle", libelle: "Salle / service" },
  { valeur: "bar", libelle: "Bar" },
  { valeur: "magasin", libelle: "Magasin / vente au comptoir" },
  { valeur: "reserve", libelle: "Réserve / cave" },
  { valeur: "chambre_froide", libelle: "Chambre froide" },
  { valeur: "livraison", libelle: "Livraisons et courses" },
  { valeur: "bureau", libelle: "Bureau / caisse" },
];

/** Espaces cochés d'office selon le métier (le visiteur les modifie). */
export const UNITES_PROPOSEES: Record<MetierId, string[]> = {
  restauration_commerciale: ["cuisine", "plonge", "salle", "bar", "reserve"],
  traiteur: ["cuisine", "plonge", "magasin", "reserve", "livraison"],
  restauration_collective: ["cuisine", "plonge", "salle", "reserve"],
  boulangerie_patisserie: ["laboratoire", "magasin", "plonge", "reserve"],
  boucherie_charcuterie: ["laboratoire", "magasin", "chambre_froide", "reserve"],
  poissonnerie: ["laboratoire", "magasin", "chambre_froide", "reserve"],
  cremerie_fromagerie: ["magasin", "reserve", "chambre_froide"],
  epicerie_primeur: ["magasin", "reserve"],
  glacier_chocolatier: ["laboratoire", "magasin", "reserve"],
};

export const EQUIPEMENTS: { valeur: string; libelle: string }[] = [
  { valeur: "gaz", libelle: "Gaz (feux, four, bouteilles)" },
  { valeur: "friteuse", libelle: "Friteuse" },
  { valeur: "four", libelle: "Four, plancha, grill" },
  { valeur: "trancheuse", libelle: "Trancheuse" },
  { valeur: "hachoir", libelle: "Hachoir" },
  { valeur: "scie", libelle: "Scie à os" },
  { valeur: "petrin", libelle: "Batteur, pétrin, robot" },
  { valeur: "lave_vaisselle", libelle: "Lave-vaisselle" },
  { valeur: "escaliers", libelle: "Escaliers, cave en sous-sol" },
  { valeur: "monte_charge", libelle: "Monte-charge" },
  { valeur: "vehicule", libelle: "Véhicule ou deux-roues" },
];

export const MESURES: { valeur: string; libelle: string }[] = [
  { valeur: "extincteurs", libelle: "Extincteurs vérifiés chaque année" },
  { valeur: "formation_incendie", libelle: "Personnel formé aux extincteurs et à l'évacuation" },
  { valeur: "sst", libelle: "Sauveteur secouriste du travail (SST)" },
  { valeur: "trousse", libelle: "Trousse de secours complète" },
  { valeur: "epi_coupure", libelle: "Gants anti-coupure" },
  { valeur: "chaussures", libelle: "Chaussures antidérapantes" },
  { valeur: "gants_thermiques", libelle: "Gants ou maniques thermiques" },
  { valeur: "tapis", libelle: "Tapis antidérapants" },
  { valeur: "hotte", libelle: "Hotte et filtres entretenus" },
  { valeur: "accueil", libelle: "Accueil sécurité des nouveaux" },
  { valeur: "produits_chimiques", libelle: "Fiches de sécurité des produits d'entretien" },
  { valeur: "verification_electrique", libelle: "Installation électrique vérifiée" },
];

export const QUESTIONS_DUERP: Question[] = [
  // ─── Étape 2 : votre équipe ─────────────────────────────────────────────
  {
    id: "personnel.effectif",
    etape: 2,
    texte: "Combien de salariés avez-vous ?",
    aide:
      "Apprentis et saisonniers compris. Le document unique est obligatoire dès le premier salarié ; à 0, " +
      "vous pouvez le préparer pour votre première embauche.",
    type: "nombre",
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: true,
  },
  {
    id: "duerp.horaires",
    etape: 2,
    texte: "Vos horaires comprennent-ils… ?",
    aide: "Cochez ce qui s'applique, ou rien.",
    type: "choix_multiple",
    options: [
      { valeur: "nuit", libelle: "Travail tard le soir ou la nuit" },
      { valeur: "coupure", libelle: "Journées en coupure" },
      { valeur: "week_end", libelle: "Week-ends et jours fériés" },
    ],
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: false,
  },
  {
    id: "duerp.travail_seul",
    etape: 2,
    texte: "Arrive-t-il qu'une personne travaille seule (ouverture, fermeture, livraison) ?",
    type: "oui_non",
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: true,
  },

  // ─── Étape 3 : vos espaces de travail ───────────────────────────────────
  {
    id: "duerp.unites",
    etape: 3,
    texte: "Quels sont vos espaces de travail ?",
    aide: "Nous avons coché les plus courants pour votre métier : ajoutez ou retirez ce qu'il faut.",
    type: "choix_multiple",
    options: UNITES,
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: true,
  },

  // ─── Étape 4 : vos équipements ──────────────────────────────────────────
  {
    id: "duerp.equipements",
    etape: 4,
    texte: "Quels équipements utilisez-vous ?",
    type: "choix_multiple",
    options: EQUIPEMENTS,
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: false,
  },

  // ─── Étape 5 : ce qui est déjà en place ─────────────────────────────────
  {
    id: "duerp.mesures",
    etape: 5,
    texte: "Qu'avez-vous déjà mis en place ?",
    aide: "Chaque mesure cochée figurera dans votre document unique, et l'action correspondante ne vous sera pas proposée.",
    type: "choix_multiple",
    options: MESURES,
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: false,
  },

  // ─── Étape 6 : accès au document ────────────────────────────────────────
  {
    id: "duerp.lieu",
    etape: 6,
    texte: "Où le document sera-t-il rangé ?",
    exemple: "Classeur rouge, bureau du gérant",
    type: "texte",
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: false,
  },
  {
    id: "duerp.responsable",
    etape: 6,
    texte: "À qui les salariés peuvent-ils le demander ?",
    exemple: "Le gérant, Paul Martin",
    type: "texte",
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: false,
  },
  {
    id: "duerp.quand",
    etape: 6,
    texte: "Quand peuvent-ils le consulter ?",
    exemple: "À tout moment pendant les heures d'ouverture",
    type: "texte",
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: false,
  },

  // ─── Étape 8 : vos coordonnées ──────────────────────────────────────────
  ...([
    ["coordonnees.nom", "Nom de l'établissement", undefined],
    ["coordonnees.adresse", "Adresse", undefined],
    ["coordonnees.code_postal", "Code postal", undefined],
    ["coordonnees.ville", "Ville", undefined],
    ["coordonnees.telephone", "Téléphone", undefined],
    ["coordonnees.email", "Adresse e-mail", "Nous vous y envoyons votre document unique."],
  ] as const).map(([id, texte, aide]): Question => ({
    id,
    etape: 8,
    texte,
    ...(aide ? { aide } : {}),
    type: "texte",
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: true,
  })),
  {
    id: "coordonnees.consentement",
    etape: 8,
    texte: "J'accepte que LockHACCP me contacte par e-mail ou par téléphone au sujet de mes documents et de l'application.",
    type: "oui_non",
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: true,
  },
];
