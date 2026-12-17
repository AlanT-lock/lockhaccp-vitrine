import { describe, expect, it } from "vitest";
import {
  FAQ_CAPTEURS,
  KIT_CAPTEURS,
  LOYER_CAPTEUR,
  PRIX_CAPTEUR,
  PRIX_PASSERELLE,
  POINTS_CAPTEURS,
  COMPARAISON_CAPTEURS,
  prixCapteurs,
  capteursProductJsonLd,
  lienCommandeCapteurs,
} from "./capteurs";
import { PAGES_FIXES } from "./pages";

const offre = (enLigne: boolean) =>
  capteursProductJsonLd(enLigne).offers as {
    price: string;
    availability: string;
    priceSpecification: { valueAddedTaxIncluded: boolean };
  };

describe("capteurs connectés", () => {
  it("grille HT du 17/12/2026 : kit 349 € ou 19,90 €/mois, capteur 79 € ou 4,90 €/mois, passerelle 199 €", () => {
    expect(KIT_CAPTEURS.achat).toBe(349);
    expect(KIT_CAPTEURS.location).toBe(19.9);
    expect(PRIX_CAPTEUR).toBe(79);
    expect(LOYER_CAPTEUR).toBe(4.9);
    expect(PRIX_PASSERELLE).toBe(199);
    // Le kit coûte moins cher que la passerelle et ses 2 capteurs achetés séparément (357 €).
    expect(PRIX_PASSERELLE + 2 * PRIX_CAPTEUR).toBeGreaterThan(KIT_CAPTEURS.achat);
  });
  it("prix pour n capteurs : le kit en compte 2", () => {
    expect(prixCapteurs(2, "achat")).toBe(349);
    expect(prixCapteurs(4, "achat")).toBe(507);
    expect(prixCapteurs(4, "location")).toBe(29.7);
    expect(prixCapteurs(1, "achat")).toBe(349);
  });
  it("plus aucune trace des anciens prix TTC (200 €, 60 €, TVA non applicable)", () => {
    const tout = JSON.stringify([POINTS_CAPTEURS, FAQ_CAPTEURS.map((f) => f.answer), COMPARAISON_CAPTEURS]);
    for (const mot of ["200€", "60€", "293 B", "TTC", "prix nets"]) expect(tout).not.toContain(mot);
    expect(tout).toContain("HT");
  });
  it("tant que la commande en ligne n'est pas ouverte : demande de devis préremplie", () => {
    const lien = lienCommandeCapteurs(false);
    expect(lien.href).toBe("/contact?sujet=materiel&choix=kit-capteurs#formulaire");
    expect(lien.externe).toBe(false);
    expect(lien.libelle).toBe("Demander un devis");
  });
  it("commande en ligne ouverte : le bouton mène à l'application", () => {
    const lien = lienCommandeCapteurs(true);
    expect(lien.externe).toBe(true);
    expect(lien.href).toMatch(/^https:\/\//);
  });
  it("données structurées : prix HT du kit, précommande tant que la commande en ligne est fermée", () => {
    expect(offre(false).price).toBe("349.00");
    expect(offre(false).priceSpecification.valueAddedTaxIncluded).toBe(false);
    expect(offre(false).availability).toBe("https://schema.org/PreOrder");
    expect(offre(true).availability).toBe("https://schema.org/InStock");
  });
  it("FAQ : internet, piles, prix, matériel", () => {
    const q = FAQ_CAPTEURS.map((f) => f.question).join(" ");
    for (const mot of ["internet", "piles", "coûtent", "matériel"]) expect(q).toContain(mot);
  });
  it("aucun tiret long dans les textes", () => {
    expect(JSON.stringify(FAQ_CAPTEURS)).not.toContain("—");
  });
  it("la page dédiée est une page publique du sitemap", () => {
    const page = PAGES_FIXES.find((p) => p.path === "/capteurs-connectes");
    expect(page?.sitemap).not.toBeNull();
  });
});
