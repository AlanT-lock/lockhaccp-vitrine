// Prospect envoyé à Closera (compte SF FORMATION) à chaque demande de démonstration faite sur
// lockhaccp.fr (/demander-demo, /application-pms) : mêmes champs et même provenance que pour
// un PMS généré (`../pms/closera.ts`), avec une note qui dit ce qui sert à l'appel.
//
// La lecture de la provenance est recopiée de `../pms/closera.ts` au lieu d'être importée :
// ce fichier-là charge tout le référentiel PMS, que la fonction de contact n'a pas à embarquer.
// Un test (src/lib/closera-demo.test.ts) vérifie que les deux lectures donnent le même résultat.

export interface Provenance {
  canal: string;
  page_arrivee?: string;
  campagne?: string;
  mot_cle?: string;
  utm_source?: string;
  utm_medium?: string;
  /** Identifiants du clic Google Ads : envoyés par le site seulement avec l'accord pour la publicité. */
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  /** Arrivée sur la page (ISO 8601). */
  arrivee_le?: string;
  /** Page rechargée, rouverte ou revenue par « Précédent » : paramètres d'un clic antérieur. */
  page_rechargee?: boolean;
  consentement_publicite?: "granted" | "denied";
}

const CHAMPS_PROVENANCE = ["canal", "page_arrivee", "campagne", "mot_cle", "utm_source", "utm_medium"] as const;
const IDENTIFIANTS_CLIC = ["gclid", "gbraid", "wbraid"] as const;
// Un identifiant tronqué serait faux : écarté s'il ne respecte pas ce format.
const IDENTIFIANT_CLIC = /^[A-Za-z0-9_-]{1,512}$/;

export function lireProvenance(entree: unknown): Provenance | null {
  if (typeof entree !== "object" || entree === null) return null;
  const brute = (entree as Record<string, unknown>).provenance;
  if (typeof brute !== "object" || brute === null || Array.isArray(brute)) return null;
  const b = brute as Record<string, unknown>;
  const p: Record<string, unknown> = {};
  for (const c of CHAMPS_PROVENANCE) {
    const v = b[c];
    if (typeof v === "string" && v.trim() !== "") p[c] = v.trim().slice(0, 120);
  }
  if (!p.canal) return null;
  for (const c of IDENTIFIANTS_CLIC) {
    const v = b[c];
    if (typeof v === "string" && IDENTIFIANT_CLIC.test(v.trim())) p[c] = v.trim();
  }
  if (typeof b.arrivee_le === "string" && !Number.isNaN(Date.parse(b.arrivee_le))) {
    p.arrivee_le = new Date(b.arrivee_le).toISOString();
  }
  if (typeof b.page_rechargee === "boolean") p.page_rechargee = b.page_rechargee;
  if (b.consentement_publicite === "granted" || b.consentement_publicite === "denied") {
    p.consentement_publicite = b.consentement_publicite;
  }
  return p as unknown as Provenance;
}

/**
 * Clic publicitaire transmis à Closera (champ `attribution`), rangé dans sa table
 * `lead_attributions` et affiché sur la fiche (« Clic publicitaire »). `submissionId`
 * (identifiant de la ligne `pms_demandes`) rend l'envoi idempotent côté Closera.
 */
export interface AttributionClic {
  submission_id: string | null;
  submitted_at: string;
  landed_at: string | null;
  page_reloaded: boolean | null;
  gclid: string | null;
  gbraid: string | null;
  wbraid: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_term: string | null;
  landing_url: string | null;
  consent_ad_user_data: "granted" | "denied" | null;
  consent_ad_personalization: "granted" | "denied" | null;
}

export function attributionPourClosera(p: Provenance | null, envoyeeLe: Date, submissionId?: string): AttributionClic | null {
  if (!p) return null;
  const consentement = p.consentement_publicite ?? null;
  return {
    submission_id: submissionId ?? null,
    submitted_at: envoyeeLe.toISOString(),
    landed_at: p.arrivee_le ?? null,
    page_reloaded: p.page_rechargee ?? null,
    gclid: p.gclid ?? null,
    gbraid: p.gbraid ?? null,
    wbraid: p.wbraid ?? null,
    utm_source: p.utm_source ?? null,
    utm_medium: p.utm_medium ?? null,
    utm_campaign: p.campagne ?? null,
    utm_term: p.mot_cle ?? null,
    landing_url: p.page_arrivee ? `https://lockhaccp.fr${p.page_arrivee}` : null,
    consent_ad_user_data: consentement,
    consent_ad_personalization: consentement,
  };
}

/** « Google Ads · mot-clé « pms gratuit » · arrivée sur /plan-de-maitrise-sanitaire ». */
export function decrireProvenance(p: Provenance | null): string {
  if (!p) return "non transmise";
  const morceaux = [p.canal];
  if (p.mot_cle) morceaux.push(`mot-clé « ${p.mot_cle} »`);
  if (p.campagne) morceaux.push(`campagne ${p.campagne}`);
  if (p.page_arrivee) morceaux.push(`arrivée sur ${p.page_arrivee}`);
  return morceaux.join(" · ");
}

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
  attribution?: AttributionClic | null;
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
