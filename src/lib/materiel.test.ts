import { describe, expect, it } from "vitest";
import {
  CONDITIONS,
  EQUIPEMENTS,
  FAQ_MATERIEL,
  PACKS,
  equipement,
  REMISE_LOCATION_ANNUELLE_POURCENT,
  remiseMaxPacks,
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
    expect(equipement("kit-capteurs")).toMatchObject({ achat: 349, location: 19.9 });
    expect(EQUIPEMENTS).toHaveLength(3);
  });
  it("packs : prix et « au lieu de » de la spec", () => {
    const attendu: Record<string, [number, number, number, number]> = {
      "tablette-etiqueteuse": [499, 568, 26.9, 29.8],
      "tablette-capteurs": [579, 648, 31.9, 34.8],
      "etiqueteuse-capteurs": [549, 618, 31.9, 34.8],
      complet: [799, 917, 44.9, 49.7],
    };
    for (const p of PACKS) {
      const [achat, achatSep, loc, locSep] = attendu[p.id];
      expect(prixPack(p, "achat")).toMatchObject({ prix: achat, separement: achatSep });
      expect(prixPack(p, "location")).toMatchObject({ prix: loc, separement: locSep });
      expect(prixPack(p, "achat").economie).toBeGreaterThan(0);
      expect(prixPack(p, "location").economie).toBeGreaterThan(0);
    }
  });
  it("« jusqu'à 12 % moins cher » : la plus forte remise d'un pack, jamais dépassée", () => {
    expect(remiseMaxPacks()).toBe(12);
    for (const p of PACKS) {
      for (const m of ["achat", "location"] as const) {
        const { prix, separement } = prixPack(p, m);
        expect(1 - prix / separement).toBeLessThan(0.13);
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
    expect(ex.annuel).toMatchObject({ abonnement: 249, pack: 480, parAn: 729, parMois: 60.75 });
  });
  it("location payée à l'année : prix ronds du 17/12, au moins 10 % de remise", () => {
    expect(REMISE_LOCATION_ANNUELLE_POURCENT).toBe(10);
    expect(loyerAnnuel(14.9)).toBe(156);
    expect(loyerAnnuel(19.9)).toBe(210);
    expect(loyerAnnuel(4.9)).toBe(48);
    expect(loyerAnnuel(26.9)).toBe(288);
    expect(loyerAnnuel(31.9)).toBe(336);
    expect(loyerAnnuel(44.9)).toBe(480);
    expect(loyer(14.9, "annuel")).toEqual({ parMois: 13, parAn: 156 });
    expect(loyer(19.9, "annuel")).toEqual({ parMois: 17.5, parAn: 210 });
    expect(loyer(14.9, "mensuel")).toEqual({ parMois: 14.9, parAn: null });
    for (const m of [...EQUIPEMENTS.map((e) => e.location), ...PACKS.map((p) => p.location), 4.9]) {
      expect(1 - loyerAnnuel(m) / (m * 12)).toBeGreaterThanOrEqual(0.1);
    }
  });
  it("packs en location annuelle : prix au mois, économie par an", () => {
    const complet = PACKS.find((p) => p.id === "complet")!;
    // Comparé aux trois équipements loués séparément et payés au mois (49,70 € x 12 = 596,40 €).
    expect(prixPack(complet, "location", "annuel")).toEqual({ prix: 40, separement: 49.7, economie: 116, parAn: 480 });
  });
  it("capteurs loués à l'année : kit + capteurs en plus", () => {
    expect(loyerCapteursAnnuel(4)).toEqual({ parAn: 306, parMois: 25.5 });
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
  it("commande en ligne : le bouton ouvre la fiche du produit dans l'espace web", () => {
    expect(lienCommandeMateriel("complet", "location", true).href).toBe("https://app.lockhaccp.fr/materiel/complet");
    expect(lienCommandeMateriel(undefined, undefined, true).href).toBe("https://app.lockhaccp.fr/materiel");
  });
  it("conditions : Klarna à l'achat seulement, location sans engagement, garanties", () => {
    expect(CONDITIONS.achat.points.join(" ")).toContain("Klarna");
    expect(CONDITIONS.location.points.join(" ")).not.toContain("Klarna");
    expect(CONDITIONS.location.points.join(" ")).toContain("sans engagement");
    expect(CONDITIONS.achat.points.join(" ")).toContain("1 an sur l'étiqueteuse, 2 ans");
    expect(JSON.stringify([CONDITIONS, FAQ_MATERIEL])).not.toMatch(/24 mois|devis/);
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
