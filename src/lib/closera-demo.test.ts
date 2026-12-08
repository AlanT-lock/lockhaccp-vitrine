// Demande de démo → prospect Closera (fonction Edge `send-contact-notification`).
// Le module vit côté Supabase ; il est testé ici parce que vitest ne parcourt que `src` et `scripts`.
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SOURCE_DEMO,
  SOURCE_REPLI,
  construireProspectDemo,
  envoyerProspectDemo,
  lireDemandeDemo,
  lireProvenance,
} from "../../supabase/functions/_shared/demo/closera_demo.ts";
import * as pms from "../../supabase/functions/_shared/pms/closera.ts";
import { CURRENT_PRICING, REMISE_DEMO_POURCENT, prixApresRemiseDemo } from "./launch";

const CORPS = {
  type: "demo",
  companyName: "  Restaurant Le Gourmet ",
  contactName: "Jeanne Martin",
  email: "Jeanne@Gourmet.fr",
  phone: "06 12 34 56 78",
  companySize: "11-25",
  message: "Nous avons deux chambres froides.",
  page: "/application-pms",
  provenance: {
    canal: "Google Ads",
    campagne: "app-recherche",
    mot_cle: "application haccp",
    page_arrivee: "/application-pms",
    utm_source: "google",
    utm_medium: "cpc",
    gclid: "Cj0KCQ_abc-123",
    consentement_publicite: "granted",
  },
};
const DATE = new Date("2026-12-08T10:00:00Z");

describe("lireDemandeDemo", () => {
  it("nettoie les champs et garde la page du formulaire", () => {
    expect(lireDemandeDemo(CORPS)).toEqual({
      companyName: "Restaurant Le Gourmet",
      contactName: "Jeanne Martin",
      email: "jeanne@gourmet.fr",
      phone: "06 12 34 56 78",
      companySize: "11-25",
      message: "Nous avons deux chambres froides.",
      page: "/application-pms",
    });
  });
  it("refuse une demande incomplète ou mal formée", () => {
    expect(lireDemandeDemo(null)).toBeNull();
    expect(lireDemandeDemo({ ...CORPS, companyName: " " })).toBeNull();
    expect(lireDemandeDemo({ ...CORPS, email: "pas-un-courriel" })).toBeNull();
    expect(lireDemandeDemo({ ...CORPS, phone: "appelez-moi" })).toBeNull();
  });
  it("écarte une page qui n'est pas un chemin du site", () => {
    expect(lireDemandeDemo({ ...CORPS, page: "https://exemple.com/x" })?.page).toBeUndefined();
  });
});

describe("construireProspectDemo", () => {
  const demande = lireDemandeDemo(CORPS)!;
  const prospect = construireProspectDemo(demande, DATE, lireProvenance(CORPS), "demande-1");

  it("reprend l'établissement, le contact et la source « demo »", () => {
    expect(prospect).toMatchObject({
      source: SOURCE_DEMO,
      company_name: "Restaurant Le Gourmet",
      email: "jeanne@gourmet.fr",
      phone: "06 12 34 56 78",
    });
  });
  it("écrit une note utile à l'appel : page, provenance, contact, taille, message, code promo", () => {
    expect(prospect.notes.split("\n")).toEqual([
      "[08/12/2026] Démo demandée sur lockhaccp.fr (page /application-pms)",
      "Provenance : Google Ads · mot-clé « application haccp » · campagne app-recherche · arrivée sur /application-pms",
      "Contact : Jeanne Martin",
      "Taille : 11 à 25 employés",
      "Message : Nous avons deux chambres froides.",
      "À la fin de la démo : code promo -15 % à vie sur l'abonnement",
      "Essai : 14 jours sans carte bancaire",
    ]);
  });
  it("annonce la même remise que le site", () => {
    expect(prospect.notes).toContain(`-${REMISE_DEMO_POURCENT} % à vie`);
  });
  it("transmet le clic publicitaire comme pour un PMS généré", () => {
    expect(prospect.attribution).toMatchObject({
      submission_id: "demande-1",
      submitted_at: DATE.toISOString(),
      gclid: "Cj0KCQ_abc-123",
      utm_campaign: "app-recherche",
      utm_term: "application haccp",
      landing_url: "https://lockhaccp.fr/application-pms",
      consent_ad_user_data: "granted",
    });
  });
  it("fonctionne sans provenance", () => {
    const sans = construireProspectDemo(demande, DATE, null, "demande-2");
    expect(sans.attribution).toBeNull();
    expect(sans.notes).toContain("Provenance : non transmise");
  });
});

describe("provenance : même lecture que pour un PMS généré", () => {
  const cas = [
    CORPS,
    { provenance: { canal: "Recherche Google", page_arrivee: "/application-pms", arrivee_le: "2026-12-08T09:00:00+01:00", page_rechargee: true, consentement_publicite: "denied" } },
    { provenance: { canal: "  ", gclid: "x" } },
    { provenance: { canal: "Google Ads", gclid: "invalide avec espaces", inconnu: "ignoré" } },
    { provenance: "texte" },
    {},
  ];
  it.each(cas.map((c, i) => [i, c] as const))("cas %i", (_i, corps) => {
    const ici = lireProvenance(corps);
    const la = pms.lireProvenance(corps);
    expect(ici).toEqual(la);
    expect(construireProspectDemo(lireDemandeDemo(CORPS)!, DATE, ici, "id").attribution).toEqual(pms.attributionPourClosera(la, DATE, "id"));
    expect(construireProspectDemo(lireDemandeDemo(CORPS)!, DATE, ici, "id").notes).toContain(`Provenance : ${pms.decrireProvenance(la)}`);
  });
});

describe("envoyerProspectDemo", () => {
  const prospect = construireProspectDemo(lireDemandeDemo(CORPS)!, DATE, null, "demande-3");
  const reponse = (corps: unknown, status = 200) => new Response(JSON.stringify(corps), { status });
  const sourcesEnvoyees = (appels: unknown[][]) =>
    appels.map(([, init]) => JSON.parse((init as RequestInit).body as string).leads[0].source);

  afterEach(() => vi.unstubAllGlobals());

  it("envoie le prospect avec la source « demo » et le jeton", async () => {
    const fetchSimule = vi.fn(async () => reponse({ results: [{ lead_id: "lead-1" }], errors: [] }));
    vi.stubGlobal("fetch", fetchSimule);
    await expect(envoyerProspectDemo("https://crm.test/leads", "jeton", prospect)).resolves.toEqual({ lead_id: "lead-1", source: SOURCE_DEMO });
    expect(fetchSimule).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSimule.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://crm.test/leads");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer jeton");
  });
  it("renvoie le prospect avec la source « pms » si le CRM refuse « demo »", async () => {
    const fetchSimule = vi
      .fn()
      .mockResolvedValueOnce(reponse({ results: [], errors: [{ error: "source inconnue" }] }))
      .mockResolvedValueOnce(reponse({ results: [{ lead_id: "lead-2" }] }));
    vi.stubGlobal("fetch", fetchSimule);
    await expect(envoyerProspectDemo("https://crm.test/leads", "jeton", prospect)).resolves.toEqual({ lead_id: "lead-2", source: SOURCE_REPLI });
    expect(sourcesEnvoyees(fetchSimule.mock.calls)).toEqual([SOURCE_DEMO, SOURCE_REPLI]);
  });
  it("retente aussi sur un refus 422, et échoue si les deux envois sont refusés", async () => {
    const fetchSimule = vi.fn(async () => reponse({ error: "champ invalide" }, 422));
    vi.stubGlobal("fetch", fetchSimule);
    await expect(envoyerProspectDemo("https://crm.test/leads", "jeton", prospect)).rejects.toThrow("Closera 422");
    expect(fetchSimule).toHaveBeenCalledTimes(2);
  });
  it("ne retente pas une panne : jeton refusé, erreur serveur, réseau", async () => {
    for (const simule of [
      vi.fn(async () => reponse({ error: "non autorisé" }, 401)),
      vi.fn(async () => reponse({ error: "panne" }, 503)),
      vi.fn(async () => { throw new TypeError("fetch failed"); }),
    ]) {
      vi.stubGlobal("fetch", simule);
      await expect(envoyerProspectDemo("https://crm.test/leads", "jeton", prospect)).rejects.toThrow();
      expect(simule).toHaveBeenCalledTimes(1);
    }
  });
});

describe("prix après le code promo de la démo", () => {
  it("24,90 € par mois → environ 21 €", () => {
    expect(prixApresRemiseDemo(CURRENT_PRICING.mainMonthly)).toBe(21);
  });
});
