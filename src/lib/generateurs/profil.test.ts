import { beforeEach, describe, expect, it } from "vitest";
import { CLE_PROFIL, enregistrerProfil, extraireProfil, lireProfil, preRemplir } from "./profil";
import type { Reponses } from "@/lib/pms/genere/types";

class StockageMemoire {
  private d = new Map<string, string>();
  getItem(k: string) { return this.d.get(k) ?? null; }
  setItem(k: string, v: string) { this.d.set(k, v); }
  removeItem(k: string) { this.d.delete(k); }
  clear() { this.d.clear(); }
}

beforeEach(() => {
  (globalThis as { localStorage?: unknown }).localStorage = new StockageMemoire();
});

describe("profil partagé des générateurs", () => {
  it("ne garde jamais le consentement ni les réponses propres à un générateur", () => {
    const p = extraireProfil({ metier: "traiteur", "coordonnees.nom": "Chez Paul", "coordonnees.consentement": true, "prep.conserves": true });
    expect(p).toEqual({ metier: "traiteur", "coordonnees.nom": "Chez Paul" });
  });

  it("reprend le brouillon PMS au premier passage, sans le consentement", () => {
    localStorage.setItem("lockhaccp-pms-brouillon", JSON.stringify({
      version: "2026.3", etape: 8,
      reponses: { metier: "poissonnerie", "coordonnees.email": "a@b.fr", "coordonnees.consentement": true, "personnel.effectif": 3 },
    }));
    expect(lireProfil()).toEqual({ metier: "poissonnerie", "coordonnees.email": "a@b.fr", "personnel.effectif": 3 });
    expect(JSON.parse(localStorage.getItem(CLE_PROFIL)!)).not.toHaveProperty("coordonnees.consentement");
  });

  it("enregistre et complète le profil", () => {
    enregistrerProfil({ metier: "traiteur", "coordonnees.nom": "A" });
    enregistrerProfil({ "coordonnees.nom": "B", "coordonnees.ville": "Lyon" });
    expect(lireProfil()).toEqual({ metier: "traiteur", "coordonnees.nom": "B", "coordonnees.ville": "Lyon" });
  });

  it("pré-remplit seulement les questions posées et n'écrase rien", () => {
    const r = { metier: "traiteur", "coordonnees.nom": "Déjà saisi" } as Reponses;
    const p = { metier: "boulangerie_patisserie" as const, "coordonnees.nom": "Profil", "coordonnees.ville": "Lyon", "activite.alcool": true };
    expect(preRemplir(r, p, ["coordonnees.nom", "coordonnees.ville"])).toEqual({
      metier: "traiteur", "coordonnees.nom": "Déjà saisi", "coordonnees.ville": "Lyon",
    });
  });
});
