// Prospect envoyé à Closera (compte SF FORMATION) à chaque demande de démonstration faite sur
// lockhaccp.fr (/demander-demo, /application-pms) : mêmes champs et même provenance que pour
// un PMS généré (`../pms/closera.ts`), avec une note qui dit ce qui sert à l'appel.
import { attributionPourClosera, decrireProvenance, lireProvenance, type AttributionPms, type Provenance } from "../pms/closera.ts";

/** Demande de démo telle que le site l'envoie à `send-contact-notification`. */
export interface DemandeDemo {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  companySize?: string;
  message?: string;
  /** Page du formulaire : « /demander-demo », « /application-pms »… */
  page?: string;
}

export interface ProspectDemo {
  source: string;
  company_name: string;
  phone: string;
  email: string;
  address: string;
  activity_domain: string;
  notes: string;
  attribution?: AttributionPms | null;
}

/** Source annoncée à Closera ; `SOURCE_REPLI` si Closera ne la connaît pas encore. */
export const SOURCE_DEMO = "demo";
export const SOURCE_REPLI = "pms";

const TAILLES: Record<string, string> = {
  "1-10": "1 à 10 employés",
  "11-25": "11 à 25 employés",
  "26-50": "26 à 50 employés",
  "50+": "plus de 50 employés",
  multi: "plusieurs établissements",
};

const COURRIEL = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/;
const TELEPHONE = /^[+0-9 .()-]{6,25}$/;
const PAGE = /^\/[a-z0-9/-]{0,80}$/;

const court = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const jour = (d: Date) => d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Paris" });

/**
 * Demande de démo lue dans le corps de la requête, ou null si elle est incomplète
 * (établissement, nom, e-mail et téléphone sont obligatoires, comme dans le formulaire).
 */
export function lireDemandeDemo(entree: unknown): DemandeDemo | null {
  if (typeof entree !== "object" || entree === null) return null;
  const e = entree as Record<string, unknown>;
  const demande: DemandeDemo = {
    companyName: court(e.companyName, 100),
    contactName: court(e.contactName, 100),
    email: court(e.email, 255).toLowerCase(),
    phone: court(e.phone, 25),
  };
  if (!demande.companyName || !demande.contactName) return null;
  if (!COURRIEL.test(demande.email) || !TELEPHONE.test(demande.phone)) return null;
  const taille = court(e.companySize, 20);
  if (taille) demande.companySize = taille;
  const message = court(e.message, 2000);
  if (message) demande.message = message;
  const page = court(e.page, 80);
  if (PAGE.test(page)) demande.page = page;
  return demande;
}

export { lireProvenance };

export function construireProspectDemo(
  demande: DemandeDemo,
  date: Date,
  provenance: Provenance | null,
  demandeId: string,
  source = SOURCE_DEMO,
): ProspectDemo {
  const lignes = [
    `[${jour(date)}] Démo demandée sur lockhaccp.fr${demande.page ? ` (page ${demande.page})` : ""}`,
    `Provenance : ${decrireProvenance(provenance)}`,
    `Contact : ${demande.contactName}`,
  ];
  if (demande.companySize) lignes.push(`Taille : ${TAILLES[demande.companySize] ?? demande.companySize}`);
  if (demande.message) lignes.push(`Message : ${demande.message}`);
  lignes.push("À la fin de la démo : code promo -15 % à vie sur l'abonnement");
  lignes.push("Essai : 14 jours sans carte bancaire");
  return {
    source,
    company_name: demande.companyName,
    phone: demande.phone,
    email: demande.email,
    address: "",
    activity_domain: "",
    notes: lignes.join("\n"),
    attribution: attributionPourClosera(provenance, date, demandeId),
  };
}

/** Closera a répondu et refuse ce prospect (champ invalide, source inconnue) : un autre libellé peut passer. */
class RefusClosera extends Error {}

async function poster(url: string, jeton: string, prospect: ProspectDemo, delaiMs: number): Promise<string> {
  const reponse = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json" },
    body: JSON.stringify({ leads: [prospect] }),
    signal: AbortSignal.timeout(delaiMs),
  });
  if (!reponse.ok) {
    const message = `Closera ${reponse.status} : ${(await reponse.text()).slice(0, 300)}`;
    throw reponse.status === 400 || reponse.status === 422 ? new RefusClosera(message) : new Error(message);
  }
  const corps = await reponse.json() as { errors?: { error: string }[]; results?: { lead_id: string }[] };
  if (corps.errors && corps.errors.length > 0) throw new RefusClosera(`Closera : ${corps.errors[0].error}`);
  const id = corps.results?.[0]?.lead_id;
  if (!id) throw new Error("Closera : identifiant du prospect absent de la réponse");
  return id;
}

/**
 * Envoi à `POST /api/extension/leads` de Closera. Si Closera refuse le prospect avec la source
 * « demo », il est renvoyé une fois avec la source des PMS : la demande n'est jamais perdue
 * pour une question de libellé, et sa note commence toujours par « Démo demandée ».
 * Une panne (réseau, délai, jeton refusé, erreur 5xx) n'est pas retentée : le visiteur attend
 * la réponse de la fonction, et l'e-mail interne signale que le prospect n'est pas parti.
 */
export async function envoyerProspectDemo(
  url: string,
  jeton: string,
  prospect: ProspectDemo,
  delaiMs = 8000,
): Promise<{ lead_id: string; source: string }> {
  try {
    return { lead_id: await poster(url, jeton, prospect, delaiMs), source: prospect.source };
  } catch (premiere) {
    if (!(premiere instanceof RefusClosera) || prospect.source === SOURCE_REPLI) throw premiere;
    console.error("[demo] Closera a refusé la source « demo », nouvel essai avec « pms » :", premiere.message);
    return { lead_id: await poster(url, jeton, { ...prospect, source: SOURCE_REPLI }, delaiMs), source: SOURCE_REPLI };
  }
}
