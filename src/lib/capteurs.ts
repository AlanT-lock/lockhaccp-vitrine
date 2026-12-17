// Option « Capteurs connectés » : textes et données structurées pour le site (page
// tarifs et page /capteurs-connectes). Les montants viennent de `materiel.ts`
// (grille HT du 14/12/2026) : kit passerelle + 2 capteurs, à l'achat ou en location.

import { formatPriceEUR } from "@/lib/launch";
import {
  CAPTEUR_SUPPLEMENTAIRE,
  CAPTEURS_DANS_KIT,
  ENGAGEMENT_LOCATION_MOIS,
  MATERIEL_COMMANDE_EN_LIGNE,
  PRIX_PASSERELLE_SEULE,
  REMISE_LOCATION_ANNUELLE_POURCENT,
  equipement,
  lienCommandeMateriel,
  loyer,
  loyerCapteursAnnuel,
  prixCapteurs,
} from "@/lib/materiel";

/** Kit capteurs : passerelle + 2 capteurs. */
export const KIT_CAPTEURS = equipement("kit-capteurs");
/** Passerelle vendue seule, HT. */
export const PRIX_PASSERELLE = PRIX_PASSERELLE_SEULE;
/** Capteur supplémentaire à l'achat, HT. */
export const PRIX_CAPTEUR = CAPTEUR_SUPPLEMENTAIRE.achat;
/** Capteur supplémentaire en location, HT par mois. */
export const LOYER_CAPTEUR = CAPTEUR_SUPPLEMENTAIRE.location;
/** Kit et capteur en plus, loués et payés à l'année (10 % de remise). */
export const KIT_CAPTEURS_ANNUEL = loyer(KIT_CAPTEURS.location, "annuel") as { parMois: number; parAn: number };
export const CAPTEUR_ANNUEL = loyer(LOYER_CAPTEUR, "annuel") as { parMois: number; parAn: number };
export { CAPTEURS_DANS_KIT, loyerCapteursAnnuel, prixCapteurs };

/** Délai de livraison annoncé. */
export const DELAI_LIVRAISON_LIBELLE = "sous 10 jours maximum";

export const CHEMIN_CAPTEURS = "/capteurs-connectes";

/** Sujet passé au formulaire de contact pour préremplir le message. */
export const SUJET_CONTACT_CAPTEURS = "capteurs";
export const MESSAGE_CONTACT_CAPTEURS =
  "Bonjour, je souhaite un devis pour des capteurs de température connectés. Nombre de frigos et congélateurs à équiper : ";

/** Bouton de commande des capteurs : demande de devis tant que la commande en ligne n'est pas ouverte. */
export function lienCommandeCapteurs(enLigne: boolean = MATERIEL_COMMANDE_EN_LIGNE) {
  return lienCommandeMateriel("kit-capteurs", undefined, enLigne);
}

const kit = (mode: "achat" | "location") =>
  mode === "achat" ? `${formatPriceEUR(KIT_CAPTEURS.achat)} HT` : `${formatPriceEUR(KIT_CAPTEURS.location)} HT/mois`;

/** Points clés, repris sur la page tarifs et la page dédiée. */
export const POINTS_CAPTEURS = [
  "À l'achat ou en location, sans frais de mise en service",
  "Livraison comprise, sous 10 jours maximum",
  "Kit préconfiguré : branchez la passerelle sur votre box, posez un capteur dans chaque enceinte",
  "Alertes par notification et e-mail, même la nuit et le week-end",
  "Relevés écrits tout seuls dans votre registre des températures",
];

export const FAQ_CAPTEURS = [
  {
    question: "Que se passe-t-il si internet coupe ?",
    answer:
      "Les capteurs continuent de mesurer. Si la passerelle ne reçoit plus rien pendant une heure, vous recevez une alerte « capteur muet » qui vous invite à vérifier la box internet et la prise de la passerelle. Pendant une coupure, les mesures ne remontent pas : pensez à faire un relevé à la main si la coupure dure.",
  },
  {
    question: "Faut-il changer les piles ?",
    answer:
      "Rarement : les piles durent environ 5 ans. L'application vous prévient quand elles faiblissent, bien avant qu'elles soient vides.",
  },
  {
    question: "Combien coûtent les capteurs ?",
    answer: `Le kit comprend la passerelle et ${CAPTEURS_DANS_KIT} capteurs : ${kit("achat")} à l'achat, ou en location ${formatPriceEUR(KIT_CAPTEURS_ANNUEL.parAn)} HT par an (soit ${formatPriceEUR(KIT_CAPTEURS_ANNUEL.parMois)} HT/mois, ${REMISE_LOCATION_ANNUELLE_POURCENT} % de remise) ou ${kit("location")} au mois, avec un engagement de ${ENGAGEMENT_LOCATION_MOIS} mois. Chaque capteur en plus coûte ${formatPriceEUR(PRIX_CAPTEUR)} HT, ou ${formatPriceEUR(CAPTEUR_ANNUEL.parAn)} HT par an en location (${formatPriceEUR(LOYER_CAPTEUR)} HT au mois). Livraison comprise, sans frais de mise en service. Les relevés automatiques et les alertes fonctionnent avec votre abonnement LockHACCP, ou pendant votre période d'essai.`,
  },
  {
    question: "Quel matériel vais-je recevoir ?",
    answer:
      "Un capteur par frigo, chambre froide ou congélateur, avec une sonde fine qui passe dans le joint de la porte : la sonde va dans l'enceinte, le boîtier reste dehors. Et une passerelle qui se branche sur votre box internet, par câble ou en Wi-Fi. Le kit arrive préconfiguré pour votre établissement. À l'achat, le matériel vous appartient ; en location, il est remplacé en cas de panne.",
  },
  {
    question: "Qui reçoit les alertes ?",
    answer:
      "Vous choisissez jusqu'à deux personnes. La première reçoit une notification et un e-mail. Si personne ne répond « Je m'en occupe » dans les 30 minutes, la deuxième personne est prévenue à son tour par e-mail.",
  },
  {
    question: "Et pendant un dégivrage ou une livraison ?",
    answer:
      "Vous mettez le capteur en pause en un geste (1 heure pour un dégivrage, 30 minutes pour une livraison). Pas de fausse alerte pendant ce temps.",
  },
  {
    question: "Les relevés automatiques sont-ils acceptés lors d'un contrôle ?",
    answer:
      "Oui : chaque relevé est daté, enregistré dans votre registre des températures et marqué « Capteur automatique ». Les alertes, ce qui a été fait et par qui sont gardés avec. Vous montrez tout depuis l'application.",
  },
  {
    question: "Les prix sont-ils HT ou TTC ?",
    answer: `Ce sont des prix hors taxes : ${kit("achat")} le kit, ou ${formatPriceEUR(KIT_CAPTEURS_ANNUEL.parAn)} HT par an en location, livraison comprise. La TVA s'ajoute au taux en vigueur.`,
  },
];

/** Comparaison honnête avec les offres habituelles du marché (relevé le 28/10/2026, sans nommer personne). */
export const COMPARAISON_CAPTEURS: { critere: string; lockhaccp: string; marche: string }[] = [
  { critere: "Prix par capteur", lockhaccp: `${formatPriceEUR(PRIX_CAPTEUR)} HT une fois, ou ${formatPriceEUR(CAPTEUR_ANNUEL.parMois)} HT par mois en location annuelle`, marche: "5 à 7 € HT par mois, tant que vous gardez l'offre" },
  { critere: "Passerelle", lockhaccp: `Comprise dans le kit à ${kit("achat")} (${CAPTEURS_DANS_KIT} capteurs inclus)`, marche: "Souvent autour de 12 € HT par mois" },
  { critere: "Mise en service", lockhaccp: "Aucuns frais : le kit arrive préconfiguré", marche: "Souvent facturée, parfois plusieurs centaines d'euros" },
  { critere: "Engagement", lockhaccp: `Aucun à l'achat, ${ENGAGEMENT_LOCATION_MOIS} mois en location`, marche: "Souvent 1 à 3 ans" },
];

/** Données structurées Product/Offer : le kit, prix HT. Précommande tant que la commande en ligne n'est pas ouverte. */
export function capteursProductJsonLd(enLigne: boolean = MATERIEL_COMMANDE_EN_LIGNE): Record<string, unknown> {
  const url = `https://lockhaccp.fr${CHEMIN_CAPTEURS}`;
  const prix = KIT_CAPTEURS.achat.toFixed(2);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "Kit capteurs de température connectés LockHACCP",
    description: `Kit de ${CAPTEURS_DANS_KIT} capteurs de température connectés et sa passerelle pour frigos et congélateurs de restaurant : alertes par notification et e-mail, relevés automatiques dans le registre HACCP. À l'achat ou en location.`,
    image: "https://lockhaccp.fr/og-image.png",
    brand: { "@type": "Brand", name: "LockHACCP" },
    offers: {
      "@type": "Offer",
      price: prix,
      priceCurrency: "EUR",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: prix,
        priceCurrency: "EUR",
        valueAddedTaxIncluded: false,
      },
      url,
      availability: enLigne ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
    },
  };
}
