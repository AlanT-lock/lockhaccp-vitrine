// Logique des questionnaires des générateurs d'affichages et de DUERP (sans
// interface) : étapes, questions visibles, contrôles, réponses de départ et
// brouillon. Même langage de questions que le PMS (../pms/genere) ; les données
// viennent de ./genere (copie du référentiel, voir synchroniser_vitrine.ts).
import { questionsVisibles } from "@/lib/pms/genere/moteur";
import { METIERS } from "@/lib/pms/genere/metiers";
import type { ElementListe, MetierId, Question, Reponses } from "@/lib/pms/genere/types";
import { erreurQuestion } from "@/lib/pms/questionnaire";
import { PLATS_MAX } from "./genere/allergenes";
import { ETAPES_AFFICHAGES, QUESTIONS_AFFICHAGES } from "./genere/affichages_questions";
import { ETAPES_DUERP, QUESTIONS_DUERP, UNITES_PROPOSEES } from "./genere/duerp_questions";
import type { EtapeQuestionnaire } from "./genere/types";
import { VERSIONS } from "./genere/versions";
import { preRemplir, type Profil } from "./profil";

export type IdGenerateurSite = "affichages" | "duerp";

export interface DefinitionGenerateur {
  id: IdGenerateurSite;
  version: string;
  etapes: EtapeQuestionnaire[];
  questions: Question[];
  /** Fonction Edge appelée (projet Supabase de l'app). */
  fonction: string;
  /** Étape « Récapitulatif » (pas de question, résumé de ce qui sera produit). */
  etapeRecapitulatif: number;
}

const definir = (d: Omit<DefinitionGenerateur, "etapeRecapitulatif">): DefinitionGenerateur => ({
  ...d,
  etapeRecapitulatif: d.etapes.findIndex((e) => e.titre === "Récapitulatif") + 1,
});

export const GENERATEURS_SITE: Record<IdGenerateurSite, DefinitionGenerateur> = {
  affichages: definir({
    id: "affichages",
    version: VERSIONS.affichages,
    etapes: ETAPES_AFFICHAGES,
    questions: QUESTIONS_AFFICHAGES,
    fonction: "generer-affichages",
  }),
  duerp: definir({
    id: "duerp",
    version: VERSIONS.duerp,
    etapes: ETAPES_DUERP,
    questions: QUESTIONS_DUERP,
    fonction: "generer-duerp",
  }),
};

export const derniereEtape = (g: DefinitionGenerateur) => g.etapes.length;

export function questionsDeLEtape(g: DefinitionGenerateur, etape: number, r: Reponses): Question[] {
  if (!r.metier) return [];
  return questionsVisibles(g.questions, r).filter((q) => q.etape === etape);
}

/** Réponses de départ pour un métier : profil du visiteur, espaces de travail proposés (DUERP). */
export function reponsesInitiales(g: DefinitionGenerateur, metier: MetierId, profil: Profil = {}): Reponses {
  const r = { metier } as Reponses;
  if (g.id === "duerp") r["duerp.unites"] = [...UNITES_PROPOSEES[metier]];
  return preRemplir(r, profil, g.questions.map((q) => q.id));
}

/** Ne garde que les réponses aux questions encore posées. */
export function nettoyerReponses(g: DefinitionGenerateur, r: Reponses): Reponses {
  const visibles = new Set(questionsVisibles(g.questions, r).map((q) => q.id));
  const propre: Reponses = { metier: r.metier };
  for (const [cle, valeur] of Object.entries(r)) if (visibles.has(cle)) propre[cle] = valeur;
  return propre;
}

function erreurPlats(v: unknown): string | null {
  const plats = Array.isArray(v) ? (v as ElementListe[]) : [];
  if (plats.length > PLATS_MAX) return `${PLATS_MAX} plats au plus.`;
  if (plats.some((p) => typeof p.nom !== "string" || p.nom.trim() === "")) return "Donnez un nom à chaque plat.";
  if (plats.some((p) => p.nom.trim().length > 80)) return "80 caractères au plus par nom de plat.";
  return null;
}

export function erreursEtape(g: DefinitionGenerateur, etape: number, r: Reponses): Record<string, string> {
  const erreurs: Record<string, string> = {};
  if (etape === 1) {
    if (!r.metier) erreurs.metier = "Choisissez votre métier.";
    return erreurs;
  }
  for (const q of questionsDeLEtape(g, etape, r)) {
    const e = q.type === "liste_plats" ? erreurPlats(r[q.id]) : erreurQuestion(q, r[q.id]);
    if (e) erreurs[q.id] = e;
  }
  if (etape === derniereEtape(g)) {
    const email = String(r["coordonnees.email"] ?? "").trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) erreurs["coordonnees.email"] = "Adresse e-mail invalide.";
    const tel = String(r["coordonnees.telephone"] ?? "").replace(/\D/g, "");
    if (tel && (tel.length < 10 || tel.length > 15)) erreurs["coordonnees.telephone"] = "Numéro de téléphone invalide.";
    if (r["coordonnees.consentement"] !== true) erreurs["coordonnees.consentement"] = "Cochez cette case pour recevoir vos documents.";
  }
  return erreurs;
}

/** Première étape incomplète (contrôle final avant l'envoi), ou null. */
export function premiereEtapeEnErreur(g: DefinitionGenerateur, r: Reponses): number | null {
  for (let etape = 1; etape <= derniereEtape(g); etape++) {
    if (Object.keys(erreursEtape(g, etape, r)).length > 0) return etape;
  }
  return null;
}

/** Erreurs du serveur (« id : raison ») rangées sous leur question, avec l'étape à rouvrir. */
export function repartirErreursServeur(
  g: DefinitionGenerateur,
  erreurs: string[],
): { etape: number | null; erreurs: Record<string, string> } {
  const etapes = new Map(g.questions.map((q) => [q.id, q.etape]));
  const rangees: Record<string, string> = {};
  let etape: number | null = null;
  for (const e of erreurs) {
    const i = e.indexOf(" : ");
    const id = i > 0 ? e.slice(0, i) : "";
    const n = etapes.get(id);
    if (n === undefined) continue;
    rangees[id] = e.slice(i + 3);
    etape = etape === null ? n : Math.min(etape, n);
  }
  return { etape, erreurs: rangees };
}

export const libelleMetier = (id: MetierId | undefined) => METIERS.find((m) => m.id === id)?.libelle ?? "";

// ─── Brouillon ──────────────────────────────────────────────────────────────

const cleBrouillon = (g: DefinitionGenerateur) => `lockhaccp-${g.id}-brouillon`;

export function sauverBrouillon(g: DefinitionGenerateur, reponses: Reponses, etape: number): void {
  try {
    localStorage.setItem(cleBrouillon(g), JSON.stringify({ version: g.version, reponses, etape }));
  } catch {
    // Navigation privée ou stockage bloqué : le questionnaire fonctionne sans brouillon.
  }
}

export function lireBrouillon(g: DefinitionGenerateur): { reponses: Reponses; etape: number } | null {
  try {
    const brut = localStorage.getItem(cleBrouillon(g));
    if (!brut) return null;
    const b = JSON.parse(brut);
    if (!b?.reponses?.metier || b.version !== g.version) return null;
    return { reponses: b.reponses, etape: b.etape };
  } catch {
    return null;
  }
}

export function effacerBrouillon(g: DefinitionGenerateur): void {
  try {
    localStorage.removeItem(cleBrouillon(g));
  } catch {
    // sans effet
  }
}
