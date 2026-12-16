import { describe, expect, it } from "vitest";
import { encartPourArticle } from "./blog-encarts";
import { TOUS_LES_ARTICLES } from "./blog";

describe("encart d'outil gratuit des articles", () => {
  it("PMS par défaut, outil adapté au sujet sinon", () => {
    expect(encartPourArticle("methode-haccp-guide-complet")).toBe("pms");
    expect(encartPourArticle("affichages-obligatoires-restaurant-2026")).toBe("affichages");
    expect(encartPourArticle("controle-sanitaire-restaurant-inspecteur-ddpp")).toBe("outils");
  });
  it("chaque article cité existe", () => {
    const slugs = new Set(TOUS_LES_ARTICLES.map((a) => a.slug));
    for (const s of ["affichages-obligatoires-restaurant-2026", "tableau-allergenes-restaurant", "controle-sanitaire-restaurant-inspecteur-ddpp"]) {
      expect(slugs.has(s), s).toBe(true);
    }
  });
});
