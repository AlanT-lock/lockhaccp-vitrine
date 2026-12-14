// Profil du visiteur, partagé par les trois générateurs gratuits (PMS,
// affichages obligatoires, DUERP) : métier, coordonnées, effectif… gardés dans
// le navigateur (clé « lockhaccp-profil ») pour ne pas les redemander d'un
// générateur à l'autre. Le consentement n'est JAMAIS repris : il se donne à
// chaque demande. Au premier passage, le profil est repris du brouillon PMS.
import { CLES_PROFIL } from "./genere/types";
import type { Reponses, ValeurReponse } from "@/lib/pms/genere/types";

export const CLE_PROFIL = "lockhaccp-profil";
const CLE_BROUILLON_PMS = "lockhaccp-pms-brouillon";

export type Profil = Partial<Record<(typeof CLES_PROFIL)[number], ValeurReponse>>;

/** Ne garde que les clés du profil (jamais le consentement ni les autres réponses). */
export function extraireProfil(r: Record<string, unknown>): Profil {
  const profil: Profil = {};
  for (const cle of CLES_PROFIL) {
    const v = r[cle];
    if (v === undefined || v === null || v === "") continue;
    if (Array.isArray(v) && v.length === 0) continue;
    profil[cle] = v as ValeurReponse;
  }
  return profil;
}

function stockage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

export function lireProfil(): Profil {
  const s = stockage();
  if (!s) return {};
  try {
    const brut = s.getItem(CLE_PROFIL);
    if (brut) {
      const p = JSON.parse(brut);
      return p && typeof p === "object" ? extraireProfil(p) : {};
    }
    // Migration : un visiteur qui a commencé son PMS avant les autres générateurs.
    const brouillon = s.getItem(CLE_BROUILLON_PMS);
    const reponses = brouillon ? JSON.parse(brouillon)?.reponses : null;
    const profil = reponses && typeof reponses === "object" ? extraireProfil(reponses) : {};
    if (Object.keys(profil).length > 0) s.setItem(CLE_PROFIL, JSON.stringify(profil));
    return profil;
  } catch {
    return {};
  }
}

/** Complète le profil avec les réponses données (les nouvelles valeurs remplacent les anciennes). */
export function enregistrerProfil(r: Record<string, unknown>): void {
  const s = stockage();
  if (!s) return;
  try {
    s.setItem(CLE_PROFIL, JSON.stringify({ ...lireProfil(), ...extraireProfil(r) }));
  } catch {
    // Navigation privée ou stockage plein : les générateurs fonctionnent sans profil.
  }
}

/**
 * Pré-remplit des réponses avec le profil, sans écraser ce que le visiteur a
 * déjà saisi, et seulement pour les questions que ce générateur pose.
 */
export function preRemplir(r: Reponses, profil: Profil, idsQuestions: Iterable<string>): Reponses {
  const posees = new Set(idsQuestions);
  const suivant = { ...r } as Reponses;
  for (const [cle, v] of Object.entries(profil)) {
    if (cle === "metier" || !posees.has(cle) || v === undefined) continue;
    if (suivant[cle] === undefined) suivant[cle] = v;
  }
  return suivant;
}
