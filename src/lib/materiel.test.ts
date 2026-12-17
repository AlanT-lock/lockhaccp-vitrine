import { describe, expect, it } from "vitest";
import {
  CONDITIONS,
  EQUIPEMENTS,
  FAQ_MATERIEL,
  PACKS,
  equipement,
  REMISE_LOCATION_ANNUELLE_POURCENT,
  exempleToutCompris,
  libellePrix,
  loyer,
  loyerAnnuel,
  loyerCapteursAnnuel,
  lienCommandeMateriel,
  messageDevisMateriel,
  prixPack,
} from "./materiel";
import { CURRENT_PRICING, MENTION_TVA } from "./launch";
import { PAGES_FIXES } from "./pages";

describe("offre matériel (grille HT validée le 14/12/2026)", () => {
  it("prix à l'unité, achat et location", () => {
    expect(equipement("etiqueteuse")).toMatchObject({ achat: 269, location: 14.9 });
    expect(equipement("tablette")).toMatchObject({ achat: 299, location: 14.9 });
    expect(equipement("kit-capteurs")).toMatchObject({ achat: 357, location: 19.9 });
    expect(EQUIPEMENTS).toHaveLength(3);
  });
  it("packs : prix et « au lieu de » de la spec", () => {
    const attendu: Record<string, [number, number, number, number]> = {
      "tablette-etiqueteuse": [519, 568, 26.9, 29.8],
      "tablette-capteurs": [599, 656, 31.9, 34.8],
      "etiqueteuse-capteurs": [569, 626, 31.9, 34.8],
      complet: [829, 925, 44.9, 49.7],
    };
    for (const p of PACKS) {
      const [achat, achatSep, loc, locSep] = attendu[p.id];
      expect(prixPack(p, "achat")).toMatchObject({ prix: achat, separement: achatSep });
      expect(prixPack(p, "location")).toMatchObject({ prix: loc, separement: locSep });
      expect(prixPack(p, "achat").economie).toBeGreaterThan(0);
      expect(prixPack(p, "location").economie).toBeGreaterThan(0);
    }
  });
  it("aucun pack ne dépasse 10,5 % de remise (« jusqu'à 10 % »)", () => {
    for (const p of PACKS) {
      for (const m of ["achat", "location"] as const) {
        const { prix, separement } = prixPack(p, m);
        expect(1 - prix / separement).toBeLessThan(0.105);
      }
    }
  });
  it("libellés HT", () => {
    expect(libellePrix(269, "achat")).toBe("269€ HT");
    expect(libellePrix(14.9, "location")).toBe("14,90€ HT/mois");
    expect(MENTION_TVA).toMatch(/hors taxes/);
  });
  it("exemple tout compris : abonnement + pack complet en location, à l'année en avant", () => {
    const ex = exempleToutCompris(CURRENT_PRICING);
    expect(ex.mensuel.parMois).toBe(69.8);
    expect(ex.annuel).toMatchObject({ abonnement: 249, pack: 484, parAn: 733, parMois: 61.08 });
  });
  it("location payée à l'année : 10 % de remise, arrondie à l'euro inférieur", () => {
    expect(REMISE_LOCATION_ANNUELLE_POURCENT).toBe(10);
    expect(loyerAnnuel(14.9)).toBe(160);
    expect(loyerAnnuel(19.9)).toBe(214);
    expect(loyerAnnuel(4.9)).toBe(52);
    expect(loyerAnnuel(44.9)).toBe(484);
    expect(loyer(14.9, "annuel")).toEqual({ parMois: 13.33, parAn: 160 });
    expect(loyer(14.9, "mensuel")).toEqual({ parMois: 14.9, parAn: null });
    for (const m of [...EQUIPEMENTS.map((e) => e.location), ...PACKS.map((p) => p.location), 4.9]) {
      expect(1 - loyerAnnuel(m) / (m * 12)).toBeGreaterThanOrEqual(0.1);
    }
  });
  it("packs en location annuelle : prix au mois, économie par an", () => {
    const complet = PACKS.find((p) => p.id === "complet")!;
    // Comparé aux trois équipements loués séparément et payés au mois (49,70 € x 12 = 596,40 €).
    expect(prixPack(complet, "location", "annuel")).toEqual({ prix: 40.33, separement: 49.7, economie: 112, parAn: 484 });
  });
  it("capteurs loués à l'année : kit + capteurs en plus", () => {
    expect(loyerCapteursAnnuel(4)).toEqual({ parAn: 318, parMois: 26.5 });
  });
  it("demande de devis : lien et message préremplis", () => {
    expect(lienCommandeMateriel("complet", "location", false).href).toBe("/contact?sujet=materiel&choix=complet&mode=location#formulaire");
    expect(lienCommandeMateriel(undefined, undefined, false).href).toBe("/contact?sujet=materiel#formulaire");
    expect(messageDevisMateriel("complet", "location")).toContain("pack complet, en location");
    expect(messageDevisMateriel("etiqueteuse", "achat")).toContain("Étiqueteuse Wi-Fi, à l'achat");
    expect(messageDevisMateriel("inconnu", null)).toContain("du matériel LockHACCP");
    expect(messageDevisMateriel("complet", "location", "annuel")).toContain("pack complet, en location payée à l'année");
    expect(lienCommandeMateriel("tablette", "location", false, "annuel").href).toContain("facturation=annuel");
    expect(lienCommandeMateriel("tablette", "achat", false, "annuel").href).not.toContain("facturation");
  });
  it("conditions : Klarna à l'achat seulement, engagement 24 mois en location", () => {
    expect(CONDITIONS.achat.points.join(" ")).toContain("Klarna");
    expect(CONDITIONS.location.points.join(" ")).not.toContain("Klarna");
    expect(CONDITIONS.location.points.join(" ")).toContain("24 mois");
    expect(CONDITIONS.location.points.join(" ")).toContain("10 % de remise");
  });
  it("le site parle d'une tablette Samsung 11 pouces, pas du modèle exact", () => {
    const tout = JSON.stringify([EQUIPEMENTS, FAQ_MATERIEL]);
    expect(tout).toContain("Samsung 11 pouces");
    expect(tout).not.toMatch(/A9\+|SM-X/);
    expect(tout).not.toContain("—");
  });
  it("la page /materiel est publique et dans le sitemap", () => {
    expect(PAGES_FIXES.find((p) => p.path === "/materiel")?.sitemap).not.toBeNull();
  });
});
