// Encart d'outil gratuit glissé dans chaque article du blog : l'outil qui
// colle au sujet de l'article (PMS par défaut), et toujours un lien vers la
// page /outils-gratuits qui les réunit.
import type { IdGenerateur } from "@/lib/generateurs/pages";

export type EncartBlog = IdGenerateur | "outils";

/** Articles dont le sujet appelle un autre outil que le PMS. */
const PAR_ARTICLE: Record<string, EncartBlog> = {
  "affichages-obligatoires-restaurant-2026": "affichages",
  "tableau-allergenes-restaurant": "affichages",
  "controle-sanitaire-restaurant-inspecteur-ddpp": "outils",
};

export const encartPourArticle = (slug: string): EncartBlog => PAR_ARTICLE[slug] ?? "pms";
