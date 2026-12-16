// Logique du questionnaire PMS (sans interface) : étapes, questions visibles,
// contrôle de chaque étape, réponses pré-remplies selon le métier, brouillon
// conservé dans le navigateur. Les données viennent de ./genere (copie du
// référentiel validé, voir lockhaccp/scripts/pms/synchroniser_vitrine.ts).
//
// Référentiel 2026.5 (16/12/2026) : 6 étapes, une seule case à cocher pour les
// préparations, trois questions oui/non pour les équipements et les zones à
// nettoyer sur le même écran ; plus d'organisation ni d'adresse.
import { questionsVisibles } from "./genere/moteur";
import { ETAPE_COORDONNEES, QUESTIONS } from "./genere/questions";
import { cochesParDefaut } from "./genere/reponses";
import type { ElementListe, MetierId, Question, Reponses } from "./genere/types";
import { VERSION_REFERENTIEL } from "./genere/version";

export const ETAPES = [
  { titre: "Votre métier", sousTitre: "Votre PMS sera entièrement adapté à votre activité." },
  { titre: "Votre activité", sousTitre: "Comment vos clients reçoivent vos produits." },
  { titre: "Ce que vous préparez", sousTitre: "Les cases habituelles de votre métier sont déjà cochées : ajustez-les." },
  { titre: "Équipements et nettoyage", sousTitre: "Votre tableau HACCP, vos fiches de température et votre plan de nettoyage." },
  { titre: "Récapitulatif", sousTitre: "Vérifiez ce que contiendra votre PMS." },
  { titre: "Vos coordonnées", sousTitre: "Ces informations apparaîtront sur la page de garde et vos fiches." },
] as const;

export const ETAPE_RECAPITULATIF = 5;
export { ETAPE_COORDONNEES };

const CLE_BROUILLON = "lockhaccp-pms-brouillon";

export function questionsDeLEtape(etape: number, r: Reponses): Question[] {
  if (!r.metier) return [];
  return questionsVisibles(QUESTIONS, r).filter((q) => q.etape === etape);
}

/** Réponses de départ : les cases habituelles du métier déjà cochées. */
export function reponsesInitiales(metier: MetierId): Reponses {
  const r: Reponses = { metier, "activite.modes_vente": [] } as Reponses;
  for (const q of QUESTIONS) {
    if (q.type === "choix_multiple" && q.id !== "activite.modes_vente" && (q.metiers === "tous" || q.metiers.includes(metier))) {
      r[q.id] = cochesParDefaut(q, metier);
    }
  }
  return r;
}

/** Ne garde que les réponses aux questions encore posées. */
export function nettoyerReponses(r: Reponses): Reponses {
  const visibles = new Set(questionsVisibles(QUESTIONS, r).map((q) => q.id));
  const propre: Reponses = { metier: r.metier };
  for (const [cle, valeur] of Object.entries(r)) if (visibles.has(cle)) propre[cle] = valeur;
  return propre;
}

// Mêmes bornes que la validation du serveur (lockhaccp/.../_shared/pms/validation.ts).
const NOM_MAX = 80;
const LISTE_MAX = 30;

const nomValide = (e: ElementListe) => typeof e.nom === "string" && e.nom.trim() !== "";
const nomTropLong = (e: ElementListe) => String(e.nom).trim().length > NOM_MAX;

/** Listes encore demandées par les autres générateurs (plats de la carte…). */
function erreurListe(liste: ElementListe[]): string | null {
  if (!liste.every(nomValide)) return "Donnez un nom à chaque élément.";
  if (liste.some(nomTropLong)) return `${NOM_MAX} caractères au plus par nom.`;
  if (liste.length > LISTE_MAX) return `${LISTE_MAX} éléments au plus.`;
  return null;
}

export function erreurQuestion(q: Question, v: unknown): string | null {
  const vide = v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);
  if (vide) {
    if (!q.obligatoire) return null;
    if (q.type === "oui_non") return "Répondez par oui ou non.";
    if (q.type === "jours") return "Choisissez au moins un jour.";
    if (q.id === "nettoyage.zones_cochees") return "Cochez au moins une zone.";
    if (q.type === "choix_multiple" || q.type === "choix_unique") return "Choisissez au moins une option.";
    if (q.type.startsWith("liste_")) return "Ajoutez au moins un élément.";
    return "Ce champ est obligatoire.";
  }
  if (q.type === "nombre" && !(Number.isInteger(v) && (v as number) >= 0)) return "Indiquez un nombre entier.";
  if (q.type === "texte" && String(v).trim().length > 200) return "200 caractères au plus.";
  if (q.type.startsWith("liste_")) return erreurListe(v as ElementListe[]);
  return null;
}

/** Erreurs de l'étape, par identifiant de question (vide = on peut continuer). */
export function erreursEtape(etape: number, r: Reponses): Record<string, string> {
  const erreurs: Record<string, string> = {};
  if (etape === 1) {
    if (!r.metier) erreurs.metier = "Choisissez votre métier.";
    return erreurs;
  }
  for (const q of questionsDeLEtape(etape, r)) {
    const e = erreurQuestion(q, r[q.id]);
    if (e) erreurs[q.id] = e;
  }
  if (etape === ETAPE_COORDONNEES) {
    const email = String(r["coordonnees.email"] ?? "").trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) erreurs["coordonnees.email"] = "Adresse e-mail invalide.";
    const tel = String(r["coordonnees.telephone"] ?? "").replace(/\D/g, "");
    if (tel && (tel.length < 10 || tel.length > 15)) erreurs["coordonnees.telephone"] = "Numéro de téléphone invalide.";
    if (r["coordonnees.consentement"] !== true) {
      erreurs["coordonnees.consentement"] = "Cochez cette case pour recevoir votre PMS.";
    }
  }
  return erreurs;
}

/** Valeur à enregistrer pour une saisie de texte : un texte facultatif effacé devient « pas de réponse ». */
export function valeurSaisie(q: Question, texte: string): string | undefined {
  return !q.obligatoire && texte.trim() === "" ? undefined : texte;
}

/** Première étape encore incomplète (contrôle final avant l'envoi), ou null. */
export function premiereEtapeEnErreur(r: Reponses): number | null {
  for (let etape = 1; etape <= ETAPES.length; etape++) {
    if (Object.keys(erreursEtape(etape, r)).length > 0) return etape;
  }
  return null;
}

/**
 * Erreurs renvoyées par le serveur (« id : raison ») rangées sous leur
 * question, avec l'étape la plus en amont à rouvrir (null si aucune n'est reconnue).
 */
export function repartirErreursServeur(erreurs: string[]): { etape: number | null; erreurs: Record<string, string> } {
  const etapes = new Map(QUESTIONS.map((q) => [q.id, q.etape as number]));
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

/**
 * Versions dont les brouillons restent utilisables (même format de réponses).
 * Aucune depuis 2026.5 : le questionnaire a changé de forme, un brouillon plus
 * ancien est oublié et le visiteur repart de zéro, sans message d'erreur.
 */
const VERSIONS_REPRISES: string[] = [];

export function sauverBrouillon(reponses: Reponses, etape: number): void {
  try {
    localStorage.setItem(CLE_BROUILLON, JSON.stringify({ version: VERSION_REFERENTIEL, reponses, etape }));
  } catch {
    // Navigation privée ou stockage bloqué : le questionnaire fonctionne sans brouillon.
  }
}

export function lireBrouillon(): { reponses: Reponses; etape: number } | null {
  try {
    const brut = localStorage.getItem(CLE_BROUILLON);
    if (!brut) return null;
    const b = JSON.parse(brut);
    if (!b || !b.reponses?.metier) return null;
    if (b.version === VERSION_REFERENTIEL) {
      const etape = Number.isInteger(b.etape) ? Math.min(Math.max(1, b.etape), ETAPES.length) : 1;
      return { reponses: b.reponses, etape };
    }
    // Versions compatibles : on garde les réponses aux questions encore posées
    // (les nouvelles seront demandées au contrôle final). Autres : on repart de zéro.
    if (VERSIONS_REPRISES.includes(b.version)) return { reponses: nettoyerReponses(b.reponses), etape: b.etape };
    effacerBrouillon();
    return null;
  } catch {
    return null;
  }
}

export function effacerBrouillon(): void {
  try {
    localStorage.removeItem(CLE_BROUILLON);
  } catch {
    // sans effet
  }
}
