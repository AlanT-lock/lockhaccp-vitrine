// Suivi des étapes des trois générateurs gratuits (PMS, affichages, DUERP) :
// on sait ainsi à quel écran les visiteurs abandonnent.
//
// Trois événements, poussés dans dataLayer (Google Tag Manager → GA4, balise
// « GA4 - Étapes des générateurs », voir docs/tag-manager/README.md) et envoyés
// au suivi interne (trackEvent → console d'administration) :
//  - generateur_etape : un écran affiché (au plus une fois par écran et par
//    chargement de page : revenir en arrière ne compte pas une 2e fois), puis
//    l'écran « fin » une fois le document généré ;
//  - generateur_champ_manquant : le visiteur a voulu continuer avec un champ
//    obligatoire vide ou invalide (au plus une fois par écran) ;
//  - generateur_erreur : l'envoi final a échoué (code HTTP ou « reseau »).
//
// Données personnelles : JAMAIS d'e-mail, de nom, de téléphone ni de ville
// dans ces événements. Seuls le générateur, le numéro et le nom de l'écran, le
// métier (identifiant de la liste) et, pour une erreur, le code et un message
// court nettoyé sont envoyés.
//
// Les conversions Google Ads (conversion_*_commence, conversion_*_genere,
// lib/conversions.ts) restent à part et ne changent pas.
import { trackEvent } from "@/lib/analytics";
import type { IdGenerateur } from "./pages";

/**
 * Nom stable de chaque écran, dans l'ordre des étapes de chaque générateur.
 * À tenir à jour si une étape est ajoutée, retirée ou déplacée (un test
 * vérifie que le nombre d'écrans correspond aux étapes de chaque questionnaire).
 */
export const NOMS_ETAPES: Record<IdGenerateur, readonly string[]> = {
  // PMS 2026.5 : équipements et nettoyage sur le même écran.
  pms: ["metier", "activite", "preparations", "equipements", "recapitulatif", "coordonnees"],
  affichages: ["metier", "etablissement", "carte", "prix_paiement", "salaries", "recapitulatif", "coordonnees"],
  duerp: ["metier", "equipe", "espaces", "equipements", "prevention", "acces_document", "recapitulatif", "coordonnees"],
};

export const ETAPE_FIN = "fin";
const MESSAGE_MAX = 100;

/** Nom stable de l'écran `etape` (1 = premier) ; « etape_N » si l'écran n'est pas répertorié. */
export function nomEtape(generateur: IdGenerateur, etape: number): string {
  return NOMS_ETAPES[generateur][etape - 1] ?? `etape_${etape}`;
}

/**
 * Message d'erreur sans donnée personnelle et tronqué : adresses e-mail et
 * suites de 5 chiffres ou plus (téléphone, code postal) remplacées.
 */
export function messageSur(message: string): string {
  return message
    .replace(/[^\s@]+@[^\s@]+/g, "[e-mail]")
    .replace(/\+?\d[\d\s.-]{3,}\d/g, "[nombre]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MESSAGE_MAX);
}

type FenetreDataLayer = { dataLayer?: unknown[] };

/**
 * Pousse un événement dans dataLayer. Tous les paramètres sont toujours
 * présents (undefined s'ils ne servent pas) : GTM garde sinon la dernière
 * valeur poussée et l'enverrait avec les événements suivants.
 */
function pousser(event: string, params: Record<string, string | number | undefined>): void {
  const complet = { generateur: undefined, etape: undefined, etape_nom: undefined, metier: undefined, statut: undefined, message: undefined, ...params };
  if (typeof window !== "undefined") ((window as FenetreDataLayer).dataLayer ??= []).push({ event, ...complet });
  const pourAdmin = Object.fromEntries(Object.entries(complet).filter(([, v]) => v !== undefined));
  try {
    trackEvent(event, pourAdmin);
  } catch {
    // Le suivi ne doit jamais gêner le questionnaire.
  }
}

/** Écrans déjà comptés pendant ce chargement de page (« pms:activite », « pms:champ:activite »…). */
const dejaVus = new Set<string>();

/** Remise à zéro (tests). */
export function oublierEtapesVues(): void {
  dejaVus.clear();
}

/** Écran affiché : compté une seule fois par chargement de page. */
export function suivreEtape(generateur: IdGenerateur, etape: number, metier?: string, nom = nomEtape(generateur, etape)): void {
  const cle = `${generateur}:${nom}`;
  if (dejaVus.has(cle)) return;
  dejaVus.add(cle);
  pousser("generateur_etape", { generateur, etape, etape_nom: nom, metier: metier || undefined });
}

/** Document généré : écran « fin », après la dernière étape. */
export function suivreFin(generateur: IdGenerateur, metier?: string): void {
  suivreEtape(generateur, NOMS_ETAPES[generateur].length + 1, metier, ETAPE_FIN);
}

/** Champ obligatoire manquant ou invalide au moment de continuer : une fois par écran. */
export function suivreChampManquant(generateur: IdGenerateur, etape: number): void {
  const nom = nomEtape(generateur, etape);
  const cle = `${generateur}:champ:${nom}`;
  if (dejaVus.has(cle)) return;
  dejaVus.add(cle);
  pousser("generateur_champ_manquant", { generateur, etape_nom: nom });
}

/** Échec de l'envoi final : code HTTP, ou « reseau » quand le serveur n'a pas répondu. */
export function suivreErreur(generateur: IdGenerateur, statut: number | "reseau", message: string): void {
  pousser("generateur_erreur", {
    generateur,
    statut: statut === 0 ? "reseau" : String(statut),
    message: messageSur(message),
  });
}
