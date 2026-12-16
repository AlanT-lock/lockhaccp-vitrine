// Appels à la fonction Edge `generer-pms` (projet Supabase de l'app LockHACCP).
import { provenanceDeLaVisite } from "../provenance";
import { VERSION_REFERENTIEL } from "./genere/version";
import type { Reponses } from "./genere/types";

const URL_FONCTION = "https://ndoxvlikhmmixvhuqczs.supabase.co/functions/v1/generer-pms";
const CLE_ANON = import.meta.env.VITE_LOCKHACCP_APP_ANON_KEY as string | undefined;

export interface Resume {
  affiches: number;
  ccp: number;
  registres: number;
}

export class ErreurPms extends Error {
  /** `erreurs` : détail renvoyé par le serveur pour un 400 (« id : raison »). */
  constructor(public statut: number, message: string, public erreurs: string[] = []) {
    super(message);
  }
}

type Corps = Record<string, unknown>;

/** Un appel à la fonction ; `0` = pas de réponse (réseau). */
async function poster(parametres: string, corps: Corps): Promise<{ statut: number; corps: Corps }> {
  let reponse: Response;
  try {
    reponse = await fetch(`${URL_FONCTION}${parametres}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(CLE_ANON ? { apikey: CLE_ANON, Authorization: `Bearer ${CLE_ANON}` } : {}),
      },
      body: JSON.stringify(corps),
    });
  } catch {
    return { statut: 0, corps: {} };
  }
  return { statut: reponse.status, corps: await reponse.json().catch(() => ({})) };
}

function erreur(statut: number, corps: Corps): ErreurPms {
  if (statut === 0) return new ErreurPms(0, "Connexion impossible. Vérifiez votre accès à Internet et réessayez.");
  const message = statut === 409 && !String(corps.message ?? "").includes("documents")
    ? "Le questionnaire a été mis à jour : rechargez la page (vos réponses sont conservées)."
    : (corps.message as string) || "Une erreur est survenue. Réessayez dans quelques minutes.";
  return new ErreurPms(statut, message, Array.isArray(corps.erreurs) ? (corps.erreurs as string[]) : []);
}

/** Réseau coupé, serveur surchargé (5xx, dont 546) : on retente, sans rien refaire de déjà fait. */
const passager = (statut: number) => statut === 0 || statut >= 500;
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Appel d'une étape, retenté 2 fois si l'échec est passager. */
async function etape(parametres: string, corps: Corps): Promise<Corps> {
  let dernier = { statut: 0, corps: {} as Corps };
  for (let essai = 0; essai < 3; essai++) {
    if (essai > 0) await pause(800 * essai);
    dernier = await poster(parametres, corps);
    if (dernier.statut >= 200 && dernier.statut < 300) return dernier.corps;
    if (!passager(dernier.statut)) break;
  }
  throw erreur(dernier.statut, dernier.corps);
}

const demande = (reponses: Reponses, extra: Corps = {}): Corps => ({ version: VERSION_REFERENTIEL, reponses, ...extra });

export const obtenirApercu = async (reponses: Reponses): Promise<Resume> => {
  const r = await poster("?apercu=1", demande(reponses, { site_web: "" }));
  if (r.statut < 200 || r.statut >= 300) throw erreur(r.statut, r.corps);
  return r.corps.resume as Resume;
};

/**
 * Génération du dossier en plusieurs appels courts (une fonction Edge n'a que
 * 2 s de calcul) : commencer → lots de PDF → terminer. `progression` reçoit
 * une valeur entre 0 et 1.
 * `siteWeb` : champ piège invisible, rempli seulement par les robots.
 */
export async function genererPms(
  reponses: Reponses,
  siteWeb: string,
  progression: (part: number) => void = () => {},
): Promise<{ lien: string; resume: Resume }> {
  progression(0);
  const debut = await etape(
    "?etape=commencer",
    // `provenance` : d'où vient le visiteur (annonce Google, recherche, autre site…), pour la fiche du prospect.
    demande(reponses, { site_web: siteWeb, provenance: provenanceDeLaVisite() }),
  );
  const id = debut.id as string;
  const jeton = debut.jeton as string;
  const total = Number(debut.total) || 0;
  // Robot : faux succès du serveur, rien à poursuivre.
  if (!id) return { lien: "", resume: debut.resume as Resume };
  let depuis = 0;
  while (depuis < total) {
    const lot = await etape("?etape=continuer", { id, jeton, depuis });
    const suivant = Number(lot.suivant);
    if (!(suivant > depuis)) throw new ErreurPms(500, "Une erreur est survenue. Réessayez dans quelques minutes.");
    depuis = suivant;
    progression((0.9 * depuis) / total);
  }
  const fin = await etape("?etape=terminer", { id, jeton });
  progression(1);
  return { lien: fin.lien as string, resume: fin.resume as Resume };
}
