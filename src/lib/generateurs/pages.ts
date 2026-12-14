// Les trois générateurs gratuits du site, pour les cartes « Vos autres
// documents gratuits » (pages de fin, pages des générateurs).
export type IdGenerateur = "pms" | "affichages" | "duerp";

export interface PageGenerateur {
  id: IdGenerateur;
  titre: string;
  description: string;
  chemin: string;
  action: string;
}

export const PAGES_GENERATEURS: PageGenerateur[] = [
  {
    id: "pms",
    titre: "Plan de Maîtrise Sanitaire",
    description: "Tableau HACCP, plan de nettoyage et fiches de traçabilité adaptés à votre métier.",
    chemin: "/plan-de-maitrise-sanitaire",
    action: "Créer mon PMS",
  },
  {
    id: "affichages",
    titre: "Affichages obligatoires",
    description: "Les affiches pour vos clients et vos salariés, déjà remplies, et la liste des documents à tenir.",
    chemin: "/affichages-obligatoires-restaurant",
    action: "Créer mes affiches",
  },
  {
    id: "duerp",
    titre: "Document unique (DUERP)",
    description: "L'évaluation des risques de votre établissement, avec le plan d'actions et l'affiche d'accès.",
    chemin: "/duerp-restaurant",
    action: "Créer mon DUERP",
  },
];

/** Lien vers un autre générateur, avec la campagne d'origine (suivi des passages d'un générateur à l'autre). */
export const lienGenerateur = (p: PageGenerateur, depuis: IdGenerateur) =>
  `${p.chemin}?utm_source=lockhaccp&utm_medium=generateur&utm_campaign=${depuis}`;
