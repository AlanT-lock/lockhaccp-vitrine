// Les trois générateurs gratuits du site, pour les cartes « Vos autres
// documents gratuits » (pages de fin, pages des générateurs).
export type IdGenerateur = "pms" | "affichages" | "duerp";

export interface PageGenerateur {
  id: IdGenerateur;
  titre: string;
  description: string;
  chemin: string;
  action: string;
  /** Page /outils-gratuits : durée, public concerné et ce que l'on reçoit. */
  duree: string;
  pourQui: string;
  recu: string[];
}

export const PAGES_GENERATEURS: PageGenerateur[] = [
  {
    id: "pms",
    titre: "Plan de Maîtrise Sanitaire",
    description: "Tableau HACCP, plan de nettoyage et fiches de traçabilité adaptés à votre métier.",
    chemin: "/plan-de-maitrise-sanitaire",
    action: "Créer mon PMS",
    duree: "Environ 10 minutes",
    pourQui: "Tout établissement qui manipule des denrées",
    recu: ["Tableau HACCP et points critiques", "Plan de nettoyage", "Procédures et fiches de traçabilité", "Un PDF complet à imprimer, avec sommaire"],
  },
  {
    id: "affichages",
    titre: "Affichages obligatoires",
    description: "Les affiches pour vos clients et vos salariés, déjà remplies, et la liste des documents à tenir.",
    chemin: "/affichages-obligatoires-restaurant",
    action: "Créer mes affiches",
    duree: "Environ 5 minutes",
    pourQui: "Tout établissement ouvert au public",
    recu: ["Affiches clients : allergènes, origine des viandes, mineurs et alcool…", "Affiches salariés, dès le premier", "Le kit d'ouverture : où placer chaque affiche, les documents à tenir"],
  },
  {
    id: "duerp",
    titre: "Document unique (DUERP)",
    description: "L'évaluation des risques de votre établissement, avec le plan d'actions et l'affiche d'accès.",
    chemin: "/duerp-restaurant",
    action: "Créer mon DUERP",
    duree: "Environ 10 minutes",
    pourQui: "Obligatoire dès le premier salarié",
    recu: ["Le document unique, par espace de travail", "Le plan d'actions", "L'affiche « Où consulter » et la fiche de mise à jour"],
  },
];

/** Lien vers un autre générateur, avec la campagne d'origine (suivi des passages d'un générateur à l'autre). */
export const lienGenerateur = (p: PageGenerateur, depuis: IdGenerateur) =>
  `${p.chemin}?utm_source=lockhaccp&utm_medium=generateur&utm_campaign=${depuis}`;
