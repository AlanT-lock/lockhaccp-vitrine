// Appels aux fonctions Edge `generer-affichages` et `generer-duerp` (projet
// Supabase de l'app LockHACCP), sur le modèle de ../pms/api.ts.
import { provenanceDeLaVisite } from "../provenance";
import type { Reponses } from "@/lib/pms/genere/types";
import type { DefinitionGenerateur } from "./questionnaire";

const URL_FONCTIONS = "https://ndoxvlikhmmixvhuqczs.supabase.co/functions/v1/";
const CLE_ANON = import.meta.env.VITE_LOCKHACCP_APP_ANON_KEY as string | undefined;

/** Chiffres montrés sur la page de fin (« 12 affiches », « 18 risques »). */
export type Resume = Record<string, number>;

export class ErreurGenerateur extends Error {
  constructor(public statut: number, message: string, public erreurs: string[] = []) {
    super(message);
  }
}

async function appeler(
  g: DefinitionGenerateur,
  reponses: Reponses,
  apercu: boolean,
  siteWeb = "",
): Promise<{ lien: string; resume: Resume }> {
  let reponse: Response;
  try {
    reponse = await fetch(`${URL_FONCTIONS}${g.fonction}${apercu ? "?apercu=1" : ""}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(CLE_ANON ? { apikey: CLE_ANON, Authorization: `Bearer ${CLE_ANON}` } : {}),
      },
      body: JSON.stringify({
        version: g.version,
        reponses,
        site_web: siteWeb,
        ...(apercu ? {} : { provenance: provenanceDeLaVisite() }),
      }),
    });
  } catch {
    throw new ErreurGenerateur(0, "Connexion impossible. Vérifiez votre accès à Internet et réessayez.");
  }
  const corps = await reponse.json().catch(() => ({}));
  if (!reponse.ok) {
    const message = reponse.status === 409
      ? "Le questionnaire a été mis à jour : rechargez la page (vos réponses sont conservées)."
      : (corps.message as string) || "Une erreur est survenue. Réessayez dans quelques minutes.";
    throw new ErreurGenerateur(reponse.status, message, Array.isArray(corps.erreurs) ? (corps.erreurs as string[]) : []);
  }
  return { lien: corps.lien as string, resume: (corps.resume ?? {}) as Resume };
}

export const obtenirApercu = (g: DefinitionGenerateur, reponses: Reponses) => appeler(g, reponses, true).then((r) => r.resume);
/** `siteWeb` : champ piège invisible, rempli seulement par les robots. */
export const generer = (g: DefinitionGenerateur, reponses: Reponses, siteWeb: string) => appeler(g, reponses, false, siteWeb);
