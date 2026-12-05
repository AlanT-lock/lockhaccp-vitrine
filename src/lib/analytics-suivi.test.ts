import { describe, expect, it } from "vitest";
import { cheminNormalise, decrireClic, parametresProvenance } from "./analytics-suivi";

describe("paramètres de provenance gardés avec la page d'arrivée", () => {
  it("garde les utm et la présence des identifiants de clic, sans leur valeur", () => {
    expect(
      parametresProvenance("?utm_source=google&utm_medium=cpc&gclid=Cj0KCQjw&gtm_latency=1&gad_campaignid=243"),
    ).toBe("?utm_source=google&utm_medium=cpc&gad_campaignid=243&gclid");
  });

  it("chaîne vide sans paramètre utile", () => {
    expect(parametresProvenance("?gtm_latency=1")).toBe("");
    expect(parametresProvenance("")).toBe("");
  });

  it("encode les valeurs", () => {
    expect(parametresProvenance("?utm_campaign=pms recherche&")).toBe("?utm_campaign=pms%20recherche");
  });
});

describe("adresse comptée d'une page", () => {
  it("retire les paramètres, l'ancre et le « / » final", () => {
    expect(cheminNormalise("/plan-de-maitrise-sanitaire?gclid=1")).toBe("/plan-de-maitrise-sanitaire");
    expect(cheminNormalise("/tarifs/#faq")).toBe("/tarifs");
    expect(cheminNormalise("/")).toBe("/");
    expect(cheminNormalise("")).toBe("/");
  });
});

describe("description d'un clic", () => {
  const base = { suivi: null, hoteSite: "lockhaccp.fr" };

  it("inscription, stores, téléphone, e-mail", () => {
    expect(decrireClic({ ...base, href: "https://app.lockhaccp.fr/signup", texte: " Essayer  14 jours " })).toEqual({
      type: "inscription",
      libelle: "Essayer 14 jours",
      cible: "app.lockhaccp.fr/signup",
    });
    expect(decrireClic({ ...base, href: "https://apps.apple.com/fr/app/lockhaccp/id1", texte: "App Store" }).type).toBe(
      "app_store",
    );
    expect(decrireClic({ ...base, href: "https://play.google.com/store/apps/details?id=x", texte: "" }).type).toBe(
      "google_play",
    );
    expect(decrireClic({ ...base, href: "tel:+33646640023", texte: "Appeler" })).toEqual({
      type: "telephone",
      libelle: "Appeler",
    });
    expect(decrireClic({ ...base, href: "mailto:contact@lockhaccp.fr", texte: "Écrire" }).type).toBe("email");
  });

  it("connexion d'un client existant (data-suivi=connexion)", () => {
    expect(decrireClic({ ...base, suivi: "connexion", href: "https://app.lockhaccp.fr/", texte: "Se connecter" }).type).toBe(
      "connexion",
    );
  });

  it("liens internes et externes", () => {
    expect(decrireClic({ ...base, href: "https://lockhaccp.fr/tarifs/?x=1", texte: "Tarifs" })).toEqual({
      type: "lien_interne",
      libelle: "Tarifs",
      cible: "/tarifs",
    });
    expect(decrireClic({ ...base, href: "https://www.legifrance.gouv.fr/loda?id=2", texte: "Arrêté" })).toEqual({
      type: "lien_externe",
      libelle: "Arrêté",
      cible: "www.legifrance.gouv.fr/loda",
    });
  });

  it("bouton sans texte", () => {
    expect(decrireClic({ ...base, href: null, texte: "   " })).toEqual({ type: "bouton", libelle: "(sans texte)" });
  });
});
