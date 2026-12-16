// FICHIER GÉNÉRÉ par lockhaccp/scripts/pms/synchroniser_vitrine.ts — ne pas modifier.
// Questions du générateur de PMS, dans l'ordre du questionnaire.
// Référentiel 2026.5 (16/12/2026) : 6 étapes. 1 = choix du métier (hors
// référentiel), 2 = activité, 3 = préparations (une question à cases à cocher),
// 4 = équipements et nettoyage, 5 = récapitulatif (site), 6 = coordonnées.
// Ce que le PMS ne demande plus a une valeur par défaut (reponses.ts) :
// 2 services par jour, eau du réseau public, nuisibles « prestataire ou interne ».
import { ZONES_PROPOSEES } from "./suggestions";
import type { Condition, MetierId, OptionQuestion, Question } from "./types";

const TOUJOURS: Condition = { toujours: true };

const RESTAURATION: MetierId[] = ["restauration_commerciale", "traiteur", "restauration_collective"];

/** Métiers qui cuisinent à l'avance (refroidissement, remise en température). */
const CUISSON_AVANCE: MetierId[] = [
  ...RESTAURATION,
  "boulangerie_patisserie",
  "boucherie_charcuterie",
];

/** Métiers qui décongèlent ou congèlent eux-mêmes. */
const CONGELATION: MetierId[] = [
  ...RESTAURATION,
  "boulangerie_patisserie",
  "boucherie_charcuterie",
  "poissonnerie",
  "glacier_chocolatier",
];

/** Étape des coordonnées (non exigées par l'aperçu du récapitulatif). */
export const ETAPE_COORDONNEES = 6;

const TOUS_METIERS: MetierId[] = [
  "restauration_commerciale", "traiteur", "restauration_collective", "boulangerie_patisserie",
  "boucherie_charcuterie", "poissonnerie", "cremerie_fromagerie", "epicerie_primeur", "glacier_chocolatier",
];

const POISSON_CRU: MetierId[] = ["restauration_commerciale", "traiteur", "poissonnerie"];

/**
 * Cases de l'étape 3. Chacune remplace une question oui/non du référentiel
 * 2026.4 (même identifiant, sans « prep. ») et déclenche exactement les mêmes
 * dangers et fiches : condition `{ question: "prep.activites", contient: … }`.
 * `metiers` : à qui la case est proposée (les métiers de l'ancienne question) ;
 * `cochee` : métiers pour qui elle est cochée d'avance.
 */
export const PREPARATIONS: OptionQuestion[] = [
  {
    valeur: "autres_viandes_crues",
    libelle: "Porc, volaille ou agneau achetés crus pour les cuisiner",
    metiers: RESTAURATION,
    cochee: RESTAURATION,
  },
  {
    valeur: "viande_hachee",
    libelle: "Viande hachée préparée sur place (steaks hachés, farces)",
    metiers: [...RESTAURATION, "boucherie_charcuterie"],
    cochee: ["boucherie_charcuterie"],
  },
  {
    valeur: "poisson_cru",
    libelle: "Poisson cru ou peu cuit (sushis, tartares, carpaccios, ceviches)",
    metiers: POISSON_CRU,
    cochee: [],
  },
  {
    valeur: "coquillages",
    libelle: "Coquillages vivants (huîtres, moules, palourdes…)",
    metiers: POISSON_CRU,
    cochee: ["poissonnerie"],
  },
  {
    valeur: "oeufs_crus",
    libelle: "Recettes à base d'œufs crus (mayonnaise maison, mousse au chocolat, tiramisu…)",
    metiers: [...RESTAURATION, "boulangerie_patisserie", "glacier_chocolatier"],
    cochee: [],
  },
  {
    valeur: "legumes_crus",
    libelle: "Fruits ou légumes servis crus (salades, crudités, fruits découpés)",
    metiers: [...RESTAURATION, "boulangerie_patisserie"],
    cochee: RESTAURATION,
  },
  {
    valeur: "conserves",
    libelle: "Ouverture de boîtes de conserve",
    metiers: RESTAURATION,
    cochee: RESTAURATION,
  },
  {
    valeur: "cuisson_avance",
    libelle: "Plats cuits à l'avance puis refroidis (sauces, fonds, plats cuisinés, crème pâtissière)",
    metiers: CUISSON_AVANCE,
    cochee: [...RESTAURATION, "boulangerie_patisserie", "boucherie_charcuterie"],
  },
  {
    valeur: "remise_temperature",
    libelle: "Préparations froides réchauffées pour être servies chaudes",
    metiers: CUISSON_AVANCE,
    cochee: RESTAURATION,
  },
  {
    valeur: "maintien_chaud",
    libelle: "Plats gardés au chaud avant le service ou la vente (bain-marie, vitrine chaude, rôtissoire)",
    metiers: CUISSON_AVANCE,
    cochee: ["restauration_collective"],
  },
  {
    valeur: "decongelation",
    libelle: "Décongélation de produits",
    metiers: CONGELATION,
    cochee: [...RESTAURATION, "boulangerie_patisserie", "poissonnerie"],
  },
  {
    valeur: "congelation_maison",
    libelle: "Congélation de produits frais ou de préparations faites sur place",
    metiers: CONGELATION,
    cochee: [],
  },
  {
    valeur: "glaces_maison",
    libelle: "Glaces fabriquées à partir d'un mélange pasteurisé sur place",
    metiers: ["glacier_chocolatier"],
    cochee: ["glacier_chocolatier"],
  },
  {
    valeur: "lait_cru",
    libelle: "Vente de fromages ou de produits au lait cru",
    metiers: ["cremerie_fromagerie", "epicerie_primeur"],
    cochee: ["cremerie_fromagerie"],
  },
  {
    valeur: "cave_affinage",
    libelle: "Affinage de fromages en cave",
    metiers: ["cremerie_fromagerie"],
    cochee: [],
  },
  {
    valeur: "decoupe",
    libelle: "Découpe ou tranchage à la demande (jambon, fromage, viande)",
    metiers: ["boucherie_charcuterie", "cremerie_fromagerie", "epicerie_primeur"],
    cochee: ["boucherie_charcuterie", "cremerie_fromagerie"],
  },
  {
    valeur: "fruits_legumes_vrac",
    libelle: "Vente de fruits et légumes frais en vrac",
    metiers: ["epicerie_primeur"],
    cochee: ["epicerie_primeur"],
  },
  {
    valeur: "livre_collectivites",
    libelle: "Livraison de collectivités (écoles, entreprises, établissements de santé)",
    metiers: ["traiteur"],
    cochee: [],
  },
];

/** Zones proposées à l'étape 4 : celles du catalogue de chaque métier (suggestions.ts). */
function optionsZones(): OptionQuestion[] {
  const parNom = new Map<string, OptionQuestion>();
  for (const metier of TOUS_METIERS) {
    for (const z of ZONES_PROPOSEES[metier]) {
      const o = parNom.get(z.nom) ?? { valeur: z.nom, libelle: z.nom, metiers: [], cochee: [] };
      o.metiers!.push(metier);
      if (z.precochee) o.cochee!.push(metier);
      parNom.set(z.nom, o);
    }
  }
  return [...parNom.values()];
}

export const QUESTIONS: Question[] = [
  // ─── Étape 2 : votre activité ───────────────────────────────────────────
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

  // ─── Étape 3 : ce que vous préparez ─────────────────────────────────────
  {
    id: "prep.activites",
    etape: 3,
    texte: "Cochez ce que vous faites en cuisine",
    aide: "Pour n'inclure dans votre PMS que les points qui vous concernent.",
    type: "choix_multiple",
    options: PREPARATIONS,
    metiers: "tous",
    condition: TOUJOURS,
    // Rien à cocher (une épicerie, par exemple) : réponse vide acceptée.
    obligatoire: false,
  },
  {
    // Garde sa question : un poisson non assaini ajoute la fiche d'assainissement.
    id: "prep.poisson_cru_assaini",
    etape: 3,
    texte: "Votre fournisseur vous livre-t-il ce poisson cru déjà assaini ?",
    aide:
      "C'est le cas si l'étiquette ou le bon de livraison indique « traité par congélation », « assaini » " +
      "ou « apte à la consommation crue ». Répondez non si vous le congelez vous-même.",
    type: "oui_non",
    metiers: POISSON_CRU,
    condition: { question: "prep.activites", contient: "poisson_cru" },
    obligatoire: true,
  },

  // ─── Étape 4 : vos équipements et votre nettoyage ───────────────────────
  // Chaque « oui » crée une ligne générique dans le PMS (tableau HACCP,
  // fiches de température, suivi des huiles) ; le client précise ensuite ses
  // vrais appareils dans l'app.
  {
    id: "equipements.refrigerateur",
    etape: 4,
    texte: "Avez-vous un ou plusieurs réfrigérateurs, chambres froides ou vitrines réfrigérées ?",
    type: "oui_non",
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: true,
  },
  {
    id: "equipements.congelateur",
    etape: 4,
    texte: "Avez-vous un ou plusieurs congélateurs ?",
    type: "oui_non",
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: true,
  },
  {
    id: "equipements.friteuse",
    etape: 4,
    texte: "Avez-vous une friteuse ?",
    type: "oui_non",
    metiers: [...RESTAURATION, "boulangerie_patisserie"],
    condition: TOUJOURS,
    obligatoire: true,
  },
  {
    id: "nettoyage.zones_cochees",
    etape: 4,
    texte: "Quelles zones faut-il nettoyer ?",
    aide: "Votre plan de nettoyage reprend les surfaces habituelles de chaque zone cochée.",
    type: "choix_multiple",
    options: optionsZones(),
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: true,
  },

  // ─── Étape 6 : vos coordonnées ──────────────────────────────────────────
  {
    id: "coordonnees.nom",
    etape: ETAPE_COORDONNEES,
    texte: "Nom de l'établissement",
    type: "texte",
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: true,
  },
  {
    id: "coordonnees.ville",
    etape: ETAPE_COORDONNEES,
    texte: "Ville",
    aide: "Elle apparaîtra sur la page de garde et vos fiches.",
    type: "texte",
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: true,
  },
  {
    id: "coordonnees.telephone",
    etape: ETAPE_COORDONNEES,
    texte: "Téléphone",
    aide: "Il apparaîtra sur vos documents et vos registres.",
    type: "texte",
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: true,
  },
  {
    id: "coordonnees.email",
    etape: ETAPE_COORDONNEES,
    texte: "Adresse e-mail",
    aide: "Nous vous y envoyons votre PMS.",
    type: "texte",
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: true,
  },
  {
    id: "coordonnees.consentement",
    etape: ETAPE_COORDONNEES,
    texte: "J'accepte que LockHACCP me contacte par e-mail ou par téléphone au sujet de mon PMS et de l'application.",
    type: "oui_non",
    metiers: "tous",
    condition: TOUJOURS,
    obligatoire: true,
  },
];
