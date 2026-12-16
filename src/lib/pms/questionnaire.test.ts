import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ETAPE_COORDONNEES, ETAPE_RECAPITULATIF, ETAPES, erreursEtape, lireBrouillon, nettoyerReponses, premiereEtapeEnErreur,
  questionsDeLEtape, repartirErreursServeur, reponsesInitiales, sauverBrouillon, valeurSaisie,
} from "./questionnaire";
import type { Reponses } from "./genere/types";
import { VERSION_REFERENTIEL } from "./genere/version";

const ids = (etape: number, r: Reponses) => questionsDeLEtape(etape, r).map((q) => q.id);

describe("étapes du questionnaire (2026.5)", () => {
  it("6 étapes : métier, activité, préparations, équipements et nettoyage, récapitulatif, coordonnées", () => {
    expect(VERSION_REFERENTIEL).toBe("2026.5");
    expect(ETAPES.map((e) => e.titre)).toEqual([
      "Votre métier", "Votre activité", "Ce que vous préparez", "Équipements et nettoyage", "Récapitulatif", "Vos coordonnées",
    ]);
    expect(ETAPE_RECAPITULATIF).toBe(5);
    expect(ETAPE_COORDONNEES).toBe(6);
  });

  it("restaurant : une seule question par étape, sauf équipements et nettoyage", () => {
    const r = reponsesInitiales("restauration_commerciale");
    expect(ids(2, r)).toEqual(["activite.modes_vente"]);
    expect(ids(3, r)).toEqual(["prep.activites"]);
    expect(ids(4, r)).toEqual(["equipements.refrigerateur", "equipements.congelateur", "equipements.friteuse", "nettoyage.zones_cochees"]);
    expect(ids(5, r)).toEqual([]);
    expect(ids(6, r)).toEqual(["coordonnees.nom", "coordonnees.ville", "coordonnees.telephone", "coordonnees.email", "coordonnees.consentement"]);
  });

  it("plus d'adresse, de code postal, d'effectif, de formation, de services par jour", () => {
    const toutes = [1, 2, 3, 4, 5, 6].flatMap((e) => ids(e, reponsesInitiales("restauration_commerciale")));
    for (const id of [
      "coordonnees.adresse", "coordonnees.code_postal", "personnel.effectif", "personnel.formation_hygiene",
      "organisation.responsable_hygiene", "organisation.eau", "activite.services_par_jour", "equipements.froids", "nettoyage.zones",
    ]) expect(toutes).not.toContain(id);
  });

  it("poisson assaini demandé seulement si « poisson cru » est coché", () => {
    const r = { ...reponsesInitiales("traiteur"), "prep.activites": ["oeufs_crus"] } as Reponses;
    expect(ids(3, r)).not.toContain("prep.poisson_cru_assaini");
    expect(ids(3, { ...r, "prep.activites": ["poisson_cru"] } as Reponses)).toContain("prep.poisson_cru_assaini");
  });

  it("pas de question friteuse pour une épicerie", () => {
    expect(ids(4, reponsesInitiales("epicerie_primeur"))).not.toContain("equipements.friteuse");
  });
});

describe("réponses initiales : cases du métier cochées d'avance", () => {
  it("restaurant : préparations et zones habituelles cochées", () => {
    const r = reponsesInitiales("restauration_commerciale");
    expect(r["prep.activites"]).toEqual(expect.arrayContaining(["legumes_crus", "cuisson_avance"]));
    expect((r["nettoyage.zones_cochees"] as string[]).length).toBeGreaterThan(0);
    expect(r["activite.modes_vente"]).toEqual([]);
  });

  it("chaque métier a au moins une zone cochée, et seulement des cases qui lui sont proposées", () => {
    for (const m of ["boulangerie_patisserie", "poissonnerie", "cremerie_fromagerie", "glacier_chocolatier"] as const) {
      const r = reponsesInitiales(m);
      expect((r["nettoyage.zones_cochees"] as string[]).length).toBeGreaterThan(0);
      const proposees = questionsDeLEtape(3, r)[0].options!.filter((o) => !o.metiers || o.metiers.includes(m)).map((o) => o.valeur);
      for (const c of r["prep.activites"] as string[]) expect(proposees).toContain(c);
    }
    expect(reponsesInitiales("boulangerie_patisserie")["prep.activites"]).not.toContain("poisson_cru");
  });
});

describe("contrôle par étape", () => {
  const complet = (): Reponses => ({
    ...reponsesInitiales("restauration_commerciale"),
    "activite.modes_vente": ["sur_place"],
    "equipements.refrigerateur": true,
    "equipements.congelateur": true,
    "equipements.friteuse": false,
    "coordonnees.nom": "Chez Paul",
    "coordonnees.ville": "Paris",
    "coordonnees.telephone": "01 02 03 04 05",
    "coordonnees.email": "paul@exemple.fr",
    "coordonnees.consentement": true,
  }) as Reponses;

  it("questionnaire complet : aucune étape en erreur", () => {
    expect(premiereEtapeEnErreur(complet())).toBeNull();
  });

  it("étape 6 : ville obligatoire, e-mail invalide et consentement non coché", () => {
    const r = { ...complet(), "coordonnees.email": "paul", "coordonnees.consentement": false } as Reponses;
    delete r["coordonnees.ville"];
    const e = erreursEtape(6, r);
    expect(e["coordonnees.ville"]).toBeTruthy();
    expect(e["coordonnees.email"]).toMatch(/e-mail/);
    expect(e["coordonnees.consentement"]).toMatch(/cochez/i);
    expect(erreursEtape(6, complet())).toEqual({});
  });

  it("étape 3 : aucune case cochée, c'est permis", () => {
    expect(erreursEtape(3, { ...complet(), "prep.activites": [] } as Reponses)).toEqual({});
  });

  it("étape 4 : oui/non sans réponse et aucune zone cochée bloquent", () => {
    const r = { ...complet(), "nettoyage.zones_cochees": [] } as Reponses;
    delete r["equipements.friteuse"];
    const e = erreursEtape(4, r);
    expect(e["equipements.friteuse"]).toMatch(/oui ou non/i);
    expect(e["nettoyage.zones_cochees"]).toMatch(/zone/i);
  });

  it("première étape incomplète", () => {
    expect(premiereEtapeEnErreur(reponsesInitiales("restauration_commerciale"))).toBe(2);
    expect(premiereEtapeEnErreur({} as Reponses)).toBe(1);
  });

  it("texte facultatif effacé : non envoyé ; obligatoire : conservé", () => {
    const nom = questionsDeLEtape(6, complet()).find((q) => q.id === "coordonnees.nom")!;
    expect(valeurSaisie({ ...nom, obligatoire: false }, "   ")).toBeUndefined();
    expect(valeurSaisie(nom, "")).toBe("");
  });
});

describe("erreurs du serveur", () => {
  it("rangées sous leur question, on revient à la plus en amont", () => {
    const r = repartirErreursServeur([
      "coordonnees.email : adresse e-mail invalide",
      "equipements.friteuse : réponse manquante",
      "Métier inconnu",
    ]);
    expect(r.etape).toBe(4);
    expect(r.erreurs).toEqual({
      "coordonnees.email": "adresse e-mail invalide",
      "equipements.friteuse": "réponse manquante",
    });
    expect(repartirErreursServeur(["Demande illisible"]).etape).toBeNull();
  });
});

describe("nettoyage des réponses", () => {
  it("retire la réponse sur le poisson assaini quand « poisson cru » est décoché", () => {
    const r = { ...reponsesInitiales("traiteur"), "prep.activites": [], "prep.poisson_cru_assaini": true } as Reponses;
    expect(nettoyerReponses(r)["prep.poisson_cru_assaini"]).toBeUndefined();
  });
});

describe("brouillon", () => {
  const stock: Record<string, string> = {};
  beforeEach(() => {
    for (const k of Object.keys(stock)) delete stock[k];
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => stock[k] ?? null,
      setItem: (k: string, v: string) => { stock[k] = v; },
      removeItem: (k: string) => { delete stock[k]; },
    });
    vi.stubGlobal("fetch", vi.fn());
  });
  afterEach(() => vi.unstubAllGlobals());

  it("enregistré dans le navigateur, jamais envoyé au serveur", () => {
    const r = { ...reponsesInitiales("traiteur"), "coordonnees.nom": "Traiteur Test" } as Reponses;
    sauverBrouillon(r, 4);
    expect(lireBrouillon()).toEqual({ reponses: r, etape: 4 });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("brouillon 2026.4 (ancien questionnaire en 8 étapes) : oublié, on repart de zéro sans erreur", () => {
    stock["lockhaccp-pms-brouillon"] = JSON.stringify({
      version: "2026.4",
      reponses: { metier: "traiteur", "prep.cuisson_avance": true, "equipements.froids": [{ nom: "Frigo" }] },
      etape: 8,
    });
    expect(lireBrouillon()).toBeNull();
    expect(stock["lockhaccp-pms-brouillon"]).toBeUndefined();
    for (const v of ["2026.1", "2020.0", undefined]) {
      stock["lockhaccp-pms-brouillon"] = JSON.stringify({ version: v, reponses: { metier: "traiteur" }, etape: 3 });
      expect(lireBrouillon()).toBeNull();
    }
  });

  it("étape hors limites ramenée dans le questionnaire", () => {
    stock["lockhaccp-pms-brouillon"] = JSON.stringify({ version: VERSION_REFERENTIEL, reponses: { metier: "traiteur" }, etape: 8 });
    expect(lireBrouillon()?.etape).toBe(6);
  });

  it("stockage indisponible ou brouillon abîmé : aucune erreur", () => {
    stock["lockhaccp-pms-brouillon"] = "pas du json";
    expect(lireBrouillon()).toBeNull();
    vi.stubGlobal("localStorage", { getItem: () => { throw new Error("bloqué"); }, setItem: () => { throw new Error("bloqué"); } });
    expect(() => sauverBrouillon(reponsesInitiales("traiteur"), 2)).not.toThrow();
    expect(lireBrouillon()).toBeNull();
  });
});
