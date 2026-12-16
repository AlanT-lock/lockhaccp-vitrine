import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

import { trackEvent } from "@/lib/analytics";
import { ETAPES } from "@/lib/pms/questionnaire";
import { GENERATEURS_SITE as GENERATEURS } from "./questionnaire";
import {
  messageSur, NOMS_ETAPES, nomEtape, oublierEtapesVues, suivreChampManquant, suivreErreur, suivreEtape, suivreFin,
} from "./suivi-etapes";

type Fenetre = { dataLayer?: Record<string, unknown>[] };
const couche = () => ((globalThis as unknown as { window: Fenetre }).window.dataLayer ?? []);

beforeEach(() => {
  (globalThis as unknown as { window: Fenetre }).window = {};
  oublierEtapesVues();
  vi.mocked(trackEvent).mockClear();
});

describe("noms des écrans", () => {
  it("un nom par étape de chaque questionnaire", () => {
    expect(NOMS_ETAPES.pms).toHaveLength(ETAPES.length);
    expect(NOMS_ETAPES.affichages).toHaveLength(GENERATEURS.affichages.etapes.length);
    expect(NOMS_ETAPES.duerp).toHaveLength(GENERATEURS.duerp.etapes.length);
    for (const noms of Object.values(NOMS_ETAPES)) {
      expect(noms[0]).toBe("metier");
      expect(noms.at(-1)).toBe("coordonnees");
      expect(noms.at(-2)).toBe("recapitulatif");
      expect(new Set(noms).size).toBe(noms.length);
    }
  });

  it("nom de repli pour un écran non répertorié", () => {
    expect(nomEtape("pms", 2)).toBe("activite");
    expect(nomEtape("pms", 42)).toBe("etape_42");
  });
});

describe("generateur_etape", () => {
  it("pousse l'écran dans dataLayer et l'envoie au suivi interne", () => {
    suivreEtape("pms", 3, "restauration_commerciale");
    expect(couche()).toEqual([{
      event: "generateur_etape", generateur: "pms", etape: 3, etape_nom: "preparations",
      metier: "restauration_commerciale", statut: undefined, message: undefined,
    }]);
    expect(trackEvent).toHaveBeenCalledWith("generateur_etape", {
      generateur: "pms", etape: 3, etape_nom: "preparations", metier: "restauration_commerciale",
    });
  });

  it("une seule fois par écran : revenir en arrière ne compte pas une 2e fois", () => {
    suivreEtape("pms", 1);
    suivreEtape("pms", 2, "traiteur");
    suivreEtape("pms", 1, "traiteur");
    suivreEtape("pms", 2, "traiteur");
    suivreEtape("pms", 3, "traiteur");
    expect(couche().map((e) => e.etape_nom)).toEqual(["metier", "activite", "preparations"]);
  });

  it("chaque générateur a ses propres écrans", () => {
    suivreEtape("affichages", 2, "boulangerie_patisserie");
    suivreEtape("duerp", 2, "boulangerie_patisserie");
    expect(couche().map((e) => `${e.generateur}:${e.etape_nom}`)).toEqual(["affichages:etablissement", "duerp:equipe"]);
  });

  it("écran « fin » après la dernière étape, une seule fois", () => {
    suivreFin("pms", "traiteur");
    suivreFin("pms", "traiteur");
    expect(couche()).toHaveLength(1);
    expect(couche()[0]).toMatchObject({ event: "generateur_etape", etape: 7, etape_nom: "fin", metier: "traiteur" });
    suivreFin("duerp");
    expect(couche()[1]).toMatchObject({ etape: 9, etape_nom: "fin", metier: undefined });
  });
});

describe("generateur_champ_manquant", () => {
  it("au plus une fois par écran, sans valeur saisie", () => {
    suivreChampManquant("pms", 6);
    suivreChampManquant("pms", 6);
    suivreChampManquant("pms", 4);
    expect(couche()).toEqual([
      expect.objectContaining({ event: "generateur_champ_manquant", generateur: "pms", etape_nom: "coordonnees" }),
      expect.objectContaining({ event: "generateur_champ_manquant", generateur: "pms", etape_nom: "equipements" }),
    ]);
    // Ne bloque pas le comptage de l'écran lui-même.
    suivreEtape("pms", 6);
    expect(couche().at(-1)).toMatchObject({ event: "generateur_etape", etape_nom: "coordonnees" });
  });
});

describe("generateur_erreur", () => {
  it("code HTTP ou « reseau », message tronqué à 100 caractères", () => {
    suivreErreur("pms", 546, "x".repeat(300));
    suivreErreur("duerp", 0, "Connexion impossible.");
    suivreErreur("affichages", "reseau", "Connexion impossible.");
    expect(couche()[0]).toMatchObject({ event: "generateur_erreur", generateur: "pms", statut: "546", etape: undefined });
    expect(String(couche()[0].message)).toHaveLength(100);
    expect(couche()[1]).toMatchObject({ statut: "reseau" });
    expect(couche()[2]).toMatchObject({ statut: "reseau" });
  });

  it("chaque échec est signalé (pas de limite par écran)", () => {
    suivreErreur("pms", 500, "Erreur");
    suivreErreur("pms", 500, "Erreur");
    expect(couche()).toHaveLength(2);
  });
});

describe("données personnelles", () => {
  it("le message ne garde ni e-mail ni numéro", () => {
    expect(messageSur("coordonnees.email : adresse jean.dupont@exemple.fr invalide")).toBe("coordonnees.email : adresse [e-mail] invalide");
    expect(messageSur("Numéro 06 12 34 56 78 refusé")).toBe("Numéro [nombre] refusé");
    expect(messageSur("Code 75011 inconnu")).toBe("Code [nombre] inconnu");
    expect(messageSur("Erreur 546")).toBe("Erreur 546");
  });

  it("aucun événement ne contient de coordonnées", () => {
    suivreEtape("pms", 6, "restauration_commerciale");
    suivreChampManquant("pms", 6);
    suivreErreur("pms", 400, "coordonnees.email : contact@bistrot.fr ; tel 0612345678");
    const texte = JSON.stringify([couche(), vi.mocked(trackEvent).mock.calls]);
    expect(texte).not.toMatch(/@|0612345678|bistrot/i);
    for (const e of couche()) {
      expect(Object.keys(e).sort()).toEqual(["etape", "etape_nom", "event", "generateur", "message", "metier", "statut"]);
    }
  });
});
