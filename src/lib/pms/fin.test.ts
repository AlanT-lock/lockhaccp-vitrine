import { describe, expect, it } from "vitest";
import { bilanPapier, lignesComparatif, phraseFiches } from "./fin";
import { reponsesInitiales } from "./questionnaire";
import type { Reponses } from "./genere/types";

describe("bilan du dossier papier", () => {
  it("compte les équipements froids, les zones et les friteuses des réponses", () => {
    const r = {
      ...reponsesInitiales("restauration_commerciale"),
      "equipements.froids": [{ nom: "Chambre froide" }, { nom: "Réfrigérateur" }, { nom: "Congélateur" }],
      "nettoyage.zones": [{ nom: "Cuisine", surfaces: [] }, { nom: "Plonge", surfaces: [] }],
      "equipements.friteuses": [{ nom: "Friteuse" }],
    } as Reponses;
    expect(bilanPapier(r)).toEqual({ froids: 3, zones: 2, friteuses: 1 });
  });

  it("2026.5 : réponses oui/non et zones cochées, comptées comme dans le dossier", () => {
    const r = {
      ...reponsesInitiales("restauration_commerciale"),
      "equipements.refrigerateur": true,
      "equipements.congelateur": true,
      "equipements.friteuse": false,
      "nettoyage.zones_cochees": ["Cuisine", "Plonge", "Sanitaires"],
    } as Reponses;
    expect(bilanPapier(r)).toEqual({ froids: 2, zones: 3, friteuses: 0 });
  });

  it("des réponses absentes comptent pour zéro", () => {
    expect(bilanPapier({ metier: "traiteur" } as Reponses)).toEqual({ froids: 0, zones: 0, friteuses: 0 });
  });
});

describe("face-à-face papier / application", () => {
  it("reprend les nombres du visiteur", () => {
    const lignes = lignesComparatif({ froids: 4, zones: 3, friteuses: 2 });
    const papier = (critere: string) => lignes.find((l) => l.critere === critere)?.papier;
    expect(papier("Températures")).toContain("4 relevés");
    expect(papier("Nettoyage")).toContain("3 zones");
    expect(papier("Huile de friture")).toContain("2 friteuses");
  });

  it("sans friteuse, pas de ligne sur l'huile", () => {
    const criteres = lignesComparatif({ froids: 4, zones: 3, friteuses: 0 }).map((l) => l.critere);
    expect(criteres).not.toContain("Huile de friture");
    expect(criteres).toEqual(["Températures", "Relevé trop haut", "Nettoyage", "Livraisons", "Jour du contrôle"]);
  });

  it("au singulier, aucun nombre n'est affiché", () => {
    const lignes = lignesComparatif({ froids: 1, zones: 1, friteuses: 1 });
    for (const l of lignes) expect(l.papier).not.toMatch(/\d/);
  });
});

describe("phrase sur les fiches", () => {
  it("donne le nombre de fiches quand il est connu", () => {
    expect(phraseFiches(9)).toContain("9 fiches de traçabilité");
    expect(phraseFiches(0)).not.toMatch(/\d/);
  });
});
