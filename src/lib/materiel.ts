// Offre matériel LockHACCP : source unique des prix (achat et location), des packs et
// des conditions, pour la page /materiel, la page tarifs, la page capteurs et les
// pages de fonctionnalités. Grille validée le 14/12/2026, tous les prix HT.
//
// La commande en ligne n'est pas encore ouverte : les boutons mènent à une demande
// de devis (formulaire de contact prérempli). Passer MATERIEL_COMMANDE_EN_LIGNE à
// `true` une fois les prix créés dans Stripe et les écrans de l'app publiés.

import { formatPriceEUR } from "@/lib/launch";
import { APP_URL } from "@/lib/links";
import { mensuelEquivalent, type Facturation } from "@/lib/tarifs-affichage";

export type ModeMateriel = "achat" | "location";
export type { Facturation };

/** Remise sur la location payée à l'année (décision du 17/12/2026). */
export const REMISE_LOCATION_ANNUELLE_POURCENT = 10;

/**
 * Loyer d'une année payée d'un coup : 12 mois moins 10 %, arrondi à l'euro inférieur
 * (la remise réelle est donc toujours d'au moins 10 %). 14,90 €/mois -> 160 € par an.
 */
/**
 * Loyers annuels décidés le 17/12/2026 : des montants qui tombent sur des mois ronds
 * (13 €, 17,50 €, 4 €, 24 €, 28 €, 40 € par mois), chacun au moins 10 % sous 12 loyers mensuels.
 */
const LOYERS_ANNUELS = new Map<number, number>([
  [14.9, 156],
  [19.9, 210],
  [4.9, 48],
  [26.9, 288],
  [31.9, 336],
  [44.9, 480],
]);

export function loyerAnnuel(mensuel: number): number {
  return LOYERS_ANNUELS.get(mensuel) ?? Math.floor(Math.round(mensuel * 12 * (100 - REMISE_LOCATION_ANNUELLE_POURCENT)) / 100);
}

/** Loyer à afficher : par mois (équivalent mensuel en annuel) et, en annuel, le montant facturé par an. */
export function loyer(mensuel: number, facturation: Facturation): { parMois: number; parAn: number | null } {
  if (facturation === "mensuel") return { parMois: mensuel, parAn: null };
  const parAn = loyerAnnuel(mensuel);
  return { parMois: mensuelEquivalent(parAn), parAn };
}

/** Les commandes passent-elles par l'application ? Non tant que la grille n'est pas dans Stripe. */
export const MATERIEL_COMMANDE_EN_LIGNE = false;

/** Durée d'engagement d'une location, en mois. */
export const ENGAGEMENT_LOCATION_MOIS = 24;

export const CHEMIN_MATERIEL = "/materiel";

export type IdEquipement = "etiqueteuse" | "tablette" | "kit-capteurs";

export interface Equipement {
  id: IdEquipement;
  nom: string;
  /** Une phrase : à quoi ça sert, dans une cuisine. */
  accroche: string;
  achat: number;
  /** Location : par mois, HT. */
  location: number;
  inclus: string[];
  /** Page qui détaille l'usage dans l'application. */
  lien: { to: string; libelle: string };
}

/** Passerelle des capteurs vendue seule (un établissement déjà équipé qui en change). */
export const PRIX_PASSERELLE_SEULE = 199;
/** Capteur supplémentaire, au-delà des 2 capteurs du kit. */
export const CAPTEUR_SUPPLEMENTAIRE = { achat: 79, location: 4.9 } as const;
/** Nombre de capteurs compris dans le kit. */
export const CAPTEURS_DANS_KIT = 2;

export const EQUIPEMENTS: Equipement[] = [
  {
    id: "etiqueteuse",
    nom: "Étiqueteuse Wi-Fi",
    accroche: "Vos étiquettes DLC imprimées depuis le téléphone ou la tablette, sans ordinateur.",
    achat: 269,
    location: 14.9,
    inclus: [
      "Étiqueteuse thermique professionnelle, Wi-Fi et Bluetooth",
      "2 rouleaux d'étiquettes offerts",
      "DLC, numéro de lot et allergènes calculés par l'application",
      "Pas d'encre ni de cartouche à racheter",
    ],
    lien: { to: "/fonctionnalites/etiquettes", libelle: "Voir les étiquettes DLC" },
  },
  {
    id: "tablette",
    nom: "Tablette de cuisine",
    accroche: "Une tablette réservée à l'hygiène, posée au passe, que toute l'équipe utilise.",
    achat: 299,
    location: 14.9,
    inclus: [
      "Tablette Samsung 11 pouces",
      "Coque renforcée avec béquille, câble magnétique et chargeur",
      "Verrouillée sur LockHACCP : pas de jeux, pas de réseaux sociaux",
      "Livrée prête à l'emploi, connectée à votre compte",
    ],
    lien: { to: "/application-pms", libelle: "Voir l'application" },
  },
  {
    id: "kit-capteurs",
    nom: "Kit capteurs connectés",
    accroche: "Vos frigos surveillés jour et nuit, et le registre des températures rempli tout seul.",
    achat: 349,
    location: 19.9,
    inclus: [
      `1 passerelle et ${CAPTEURS_DANS_KIT} capteurs à sonde`,
      "Une mesure toutes les 10 minutes, alertes la nuit et le week-end",
      "Préconfiguré pour votre établissement, installé en 5 minutes",
      `Capteur en plus : ${formatPriceEUR(CAPTEUR_SUPPLEMENTAIRE.achat)} HT ou ${formatPriceEUR(CAPTEUR_SUPPLEMENTAIRE.location)} HT/mois`,
    ],
    lien: { to: "/capteurs-connectes", libelle: "Voir les capteurs connectés" },
  },
];

export function equipement(id: IdEquipement): Equipement {
  const e = EQUIPEMENTS.find((x) => x.id === id);
  if (!e) throw new Error(`Équipement inconnu : ${id}`);
  return e;
}

export type IdPack = "tablette-etiqueteuse" | "tablette-capteurs" | "etiqueteuse-capteurs" | "complet";

export interface Pack {
  id: IdPack;
  nom: string;
  contenu: IdEquipement[];
  achat: number;
  location: number;
  /** Pack mis en avant (le plus complet). */
  vedette?: boolean;
}

export const PACKS: Pack[] = [
  { id: "tablette-etiqueteuse", nom: "Tablette + étiqueteuse", contenu: ["tablette", "etiqueteuse"], achat: 499, location: 26.9 },
  { id: "tablette-capteurs", nom: "Tablette + capteurs", contenu: ["tablette", "kit-capteurs"], achat: 579, location: 31.9 },
  { id: "etiqueteuse-capteurs", nom: "Étiqueteuse + capteurs", contenu: ["etiqueteuse", "kit-capteurs"], achat: 549, location: 31.9 },
  { id: "complet", nom: "Pack complet", contenu: ["tablette", "etiqueteuse", "kit-capteurs"], achat: 799, location: 44.9, vedette: true },
];

const arrondi = (n: number) => Math.round(n * 100) / 100;

/**
 * Prix du pack, et ce que coûteraient les mêmes équipements pris séparément. En location,
 * `prix` et `separement` sont par mois (équivalent mensuel en annuel) ; `economie` est par
 * mois en mensuel et par an en annuel (`parAn` : montant facturé chaque année). En annuel,
 * la comparaison se fait avec les équipements loués séparément et payés au mois : c'est
 * ce que le client paierait sans pack ni paiement annuel.
 */
export function prixPack(
  pack: Pack,
  mode: ModeMateriel,
  facturation: Facturation = "mensuel",
): { prix: number; separement: number; economie: number; parAn: number | null } {
  if (mode === "achat" || facturation === "mensuel") {
    const separement = arrondi(pack.contenu.reduce((s, id) => s + equipement(id)[mode], 0));
    return { prix: pack[mode], separement, economie: arrondi(separement - pack[mode]), parAn: null };
  }
  const parAn = loyerAnnuel(pack.location);
  const separementMensuel = arrondi(pack.contenu.reduce((s, id) => s + equipement(id).location, 0));
  return {
    prix: mensuelEquivalent(parAn),
    separement: separementMensuel,
    economie: Math.floor(separementMensuel * 12 - parAn),
    parAn,
  };
}

/** Kit capteurs pour `nbCapteurs` enceintes (2 au minimum : ceux du kit). */
export function prixCapteurs(nbCapteurs: number, mode: ModeMateriel): number {
  const enPlus = Math.max(0, nbCapteurs - CAPTEURS_DANS_KIT);
  return arrondi(equipement("kit-capteurs")[mode] + enPlus * CAPTEUR_SUPPLEMENTAIRE[mode]);
}

/** Plus forte remise d'un pack à l'achat par rapport aux équipements achetés séparément, en % entier (arrondi vers le bas). */
export function remiseMaxPacks(): number {
  return Math.max(
    ...PACKS.map((p) => {
      const { economie, separement } = prixPack(p, "achat");
      return Math.floor((economie / separement) * 100);
    }),
  );
}

/** Location de `nbCapteurs` capteurs payée à l'année : kit + capteurs en plus, chacun à son loyer annuel. */
export function loyerCapteursAnnuel(nbCapteurs: number): { parAn: number; parMois: number } {
  const enPlus = Math.max(0, nbCapteurs - CAPTEURS_DANS_KIT);
  const parAn = loyerAnnuel(equipement("kit-capteurs").location) + enPlus * loyerAnnuel(CAPTEUR_SUPPLEMENTAIRE.location);
  return { parAn, parMois: mensuelEquivalent(parAn) };
}

/** « 269€ HT » ou « 14,90€ HT/mois ». */
export function libellePrix(montant: number, mode: ModeMateriel): string {
  return mode === "achat" ? `${formatPriceEUR(montant)} HT` : `${formatPriceEUR(montant)} HT/mois`;
}

/** Conditions affichées sous la grille, par mode. */
export const CONDITIONS: Record<ModeMateriel, { titre: string; points: string[] }> = {
  achat: {
    titre: "À l'achat",
    points: [
      "Paiement en une fois, ou en plusieurs fois avec Klarna",
      "Le matériel vous appartient",
      "Livraison comprise en France métropolitaine",
      "Tablette libérée sur simple demande si vous voulez l'utiliser autrement",
    ],
  },
  location: {
    titre: "En location",
    points: [
      "Aucun achat de départ : le loyer s'ajoute à votre abonnement LockHACCP",
      `Payé à l'année : ${REMISE_LOCATION_ANNUELLE_POURCENT} % de remise sur le loyer`,
      `Engagement de ${ENGAGEMENT_LOCATION_MOIS} mois, puis au même prix, sans engagement`,
      "En panne ? Nous remplaçons le matériel",
      "Livraison comprise, retour gratuit en fin de contrat",
    ],
  },
};

/** Sujet passé au formulaire de contact pour préremplir une demande de devis matériel. */
export const SUJET_CONTACT_MATERIEL = "materiel";

const NOMS_DEVIS: Record<IdEquipement | IdPack, string> = {
  ...Object.fromEntries(EQUIPEMENTS.map((e) => [e.id, e.nom])),
  ...Object.fromEntries(PACKS.map((p) => [p.id, `pack ${p.nom.replace(/^Pack /, "").toLowerCase()}`])),
} as Record<IdEquipement | IdPack, string>;

/** Message prérempli : « Bonjour, je souhaite un devis pour : Kit capteurs connectés, en location. » */
export function messageDevisMateriel(choix?: string | null, mode?: string | null, facturation?: string | null): string {
  const nom = choix && choix in NOMS_DEVIS ? NOMS_DEVIS[choix as IdEquipement | IdPack] : null;
  const modeTexte =
    mode === "achat"
      ? ", à l'achat"
      : mode === "location"
        ? facturation === "annuel"
          ? ", en location payée à l'année"
          : facturation === "mensuel"
            ? ", en location payée au mois"
            : ", en location"
        : "";
  const objet = nom ? `${nom}${modeTexte}` : "du matériel LockHACCP";
  return `Bonjour, je souhaite un devis pour : ${objet}.\nNom de l'établissement : \nNombre de frigos et congélateurs à équiper : `;
}

/** Lien du bouton de commande : l'application une fois la commande en ligne ouverte, sinon une demande de devis. */
export function lienCommandeMateriel(
  choix?: IdEquipement | IdPack,
  mode?: ModeMateriel,
  enLigne: boolean = MATERIEL_COMMANDE_EN_LIGNE,
  facturation?: Facturation,
): { href: string; libelle: string; externe: boolean } {
  if (enLigne) return { href: APP_URL, libelle: "Commander dans l'application", externe: true };
  const params = new URLSearchParams({ sujet: SUJET_CONTACT_MATERIEL });
  if (choix) params.set("choix", choix);
  if (mode) params.set("mode", mode);
  if (mode === "location" && facturation) params.set("facturation", facturation);
  return { href: `/contact?${params.toString()}#formulaire`, libelle: "Demander un devis", externe: false };
}

/**
 * Exemple « tout compris » : abonnement + pack complet en location, payés à l'année
 * (mis en avant) ou au mois.
 */
export function exempleToutCompris(abonnement: { mainMonthly: number; mainYearly: number }) {
  const pack = PACKS.find((p) => p.id === "complet")!;
  const parAn = abonnement.mainYearly + loyerAnnuel(pack.location);
  return {
    pack,
    annuel: { parAn, parMois: mensuelEquivalent(parAn), abonnement: abonnement.mainYearly, pack: loyerAnnuel(pack.location) },
    mensuel: { parMois: arrondi(abonnement.mainMonthly + pack.location), abonnement: abonnement.mainMonthly, pack: pack.location },
  };
}

/** Offres tout compris du marché (tablette, imprimante, capteurs), relevées le 14/12/2026, sans nommer personne. */
export const MARCHE_TOUT_COMPRIS = "souvent plus de 110 € HT par mois, plus des frais de mise en service de plusieurs centaines d'euros";

export const FAQ_MATERIEL = [
  {
    question: "Les prix du matériel sont-ils HT ?",
    answer:
      "Oui, tous nos prix sont affichés hors taxes, comme pour l'abonnement. La livraison en France métropolitaine est comprise, et il n'y a pas de frais de mise en service.",
  },
  {
    question: "Faut-il acheter ou louer ?",
    answer: `L'achat coûte moins cher sur la durée et le matériel vous appartient. La location évite la dépense de départ, le loyer s'ajoute à votre abonnement et nous remplaçons le matériel en cas de panne. Elle engage sur ${ENGAGEMENT_LOCATION_MOIS} mois.`,
  },
  {
    question: "Y a-t-il une remise si je paie la location à l'année ?",
    answer: `Oui : ${REMISE_LOCATION_ANNUELLE_POURCENT} % de remise sur le loyer payé à l'année. L'étiqueteuse passe ainsi de ${formatPriceEUR(equipement("etiqueteuse").location)} HT par mois à ${formatPriceEUR(loyerAnnuel(equipement("etiqueteuse").location))} HT par an, soit ${formatPriceEUR(loyer(equipement("etiqueteuse").location, "annuel").parMois)} HT par mois. Le loyer annuel est facturé avec votre abonnement LockHACCP.`,
  },
  {
    question: "Quelle tablette vais-je recevoir ?",
    answer:
      "Une tablette Samsung de 11 pouces (Galaxy Tab de la gamme A ou équivalente), avec une coque renforcée à béquille, un câble magnétique et son chargeur. Le modèle exact figure sur le devis. Elle arrive verrouillée sur LockHACCP : votre équipe ne peut pas l'utiliser pour autre chose.",
  },
  {
    question: "Puis-je utiliser ma propre étiqueteuse ou ma propre tablette ?",
    answer:
      "Oui. LockHACCP fonctionne sur tout téléphone, tablette ou ordinateur, et imprime sur les étiqueteuses Brother, Zebra et Epson en réseau. Le matériel LockHACCP est une option pour ceux qui n'en ont pas.",
  },
  {
    question: "Que se passe-t-il en cas de panne ou de casse ?",
    answer:
      "En location, un matériel en panne est remplacé. La casse, la perte et le vol restent à votre charge. À l'achat, le matériel est couvert par la garantie du fabricant.",
  },
  {
    question: "Et à la fin de la location ?",
    answer: `Après ${ENGAGEMENT_LOCATION_MOIS} mois, la location continue au même prix, sans engagement. Si vous l'arrêtez, vous renvoyez le matériel avec l'étiquette de retour que nous vous fournissons.`,
  },
  {
    question: "Peut-on payer le matériel en plusieurs fois ?",
    answer:
      `Oui, à l'achat, avec Klarna. La location, elle, se règle avec votre abonnement LockHACCP, au mois ou à l'année (${REMISE_LOCATION_ANNUELLE_POURCENT} % de remise).`,
  },
  {
    question: "Comment commander ?",
    answer:
      "Demandez un devis depuis cette page : nous revenons vers vous avec le détail et le lien de paiement. Le matériel part ensuite préconfiguré pour votre établissement.",
  },
];
