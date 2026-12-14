// FICHIER GÉNÉRÉ par lockhaccp/scripts/pms/synchroniser_vitrine.ts — ne pas modifier.
// Types communs aux trois générateurs gratuits du site (PMS, affichages
// obligatoires, DUERP). Les questions, les métiers et le moteur de conditions
// sont ceux du PMS (../pms/types.ts, ../pms/moteur.ts) : un seul langage de
// questionnaire pour les trois. TypeScript pur, copié vers le site.
import type { Metier, Question } from "../../pms/genere/types";

export type IdGenerateur = "pms" | "affichages" | "duerp";

export interface EtapeQuestionnaire {
  titre: string;
  sousTitre: string;
}

/**
 * Partie « questionnaire » d'un référentiel : ce que le site affiche et ce que
 * le serveur contrôle. L'étape 1 est toujours le choix du métier ; les
 * questions `coordonnees.*` forment la dernière étape.
 */
export interface QuestionnaireGenerateur {
  id: IdGenerateur;
  version: string;
  metiers: Metier[];
  etapes: EtapeQuestionnaire[];
  questions: Question[];
}

/** Libellé court de chaque générateur (notes Closera, e-mails, page de fin). */
export const NOMS_GENERATEURS: Record<IdGenerateur, string> = {
  pms: "PMS",
  affichages: "Affichages obligatoires",
  duerp: "DUERP",
};

/** Réponses partagées entre générateurs (profil gardé dans le navigateur du visiteur). */
export const CLES_PROFIL = [
  "metier",
  "coordonnees.nom",
  "coordonnees.adresse",
  "coordonnees.code_postal",
  "coordonnees.ville",
  "coordonnees.telephone",
  "coordonnees.email",
  "personnel.effectif",
  "personnel.formation_hygiene",
  "activite.modes_vente",
  "activite.alcool",
] as const;

/** Questions de coordonnées : jamais exigées pour un aperçu. */
export const estCoordonnee = (q: Question) => q.id.startsWith("coordonnees.");
