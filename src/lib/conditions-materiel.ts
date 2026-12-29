// Textes contractuels du matériel (29/12/2026) : conditions générales de vente
// et conditions de location. Module sans import : copié tel quel dans le site
// vitrine (src/lib/conditions-materiel.ts) pour les pages publiques.
// Toute modification change VERSION_CONDITIONS : les commandes gardent la
// version acceptée et le PDF signé.

export const VERSION_CONDITIONS = "2026-12-29";

export const SOCIETE = {
  nom: "LockHACCP",
  forme: "SARL à associé unique au capital de 1 000 €",
  adresse: "20 Ancien Chemin des Vallergues, 06400 Cannes",
  rcs: "134 655 620 RCS Cannes",
  siret: "134 655 620 00018",
  tva: "FR90134655620",
  email: "contact@lockhaccp.fr",
} as const;

export interface Article {
  titre: string;
  paragraphes: string[];
}

const PREUVE: Article = {
  titre: "Preuve et signature électronique",
  paragraphes: [
    "La commande est passée en ligne depuis le compte LockHACCP du client. Les parties conviennent que la case cochée, l'identité et la fonction indiquées, la date, l'heure, l'adresse IP et l'empreinte numérique du document valent signature électronique au sens des articles 1366 et 1367 du Code civil et du règlement européen eIDAS, et qu'elles font preuve entre elles.",
    "La personne qui commande déclare avoir le pouvoir d'engager la société du client. Le document accepté est envoyé par e-mail au format PDF et reste disponible dans l'application.",
  ],
};

const DROIT: Article = {
  titre: "Droit applicable et litiges",
  paragraphes: [
    "Le droit français s'applique. En cas de désaccord, les parties cherchent d'abord une solution amiable, en écrivant à contact@lockhaccp.fr. À défaut, et si le client est commerçant, le tribunal de commerce de Cannes est compétent.",
  ],
};

const DONNEES: Article = {
  titre: "Données personnelles",
  paragraphes: [
    "Les nom, téléphone, e-mail et adresse de livraison servent à traiter la commande, la livraison, la facturation et l'assistance. Ils sont transmis au transporteur et au prestataire de paiement. Les droits du client et les durées de conservation figurent dans la politique de confidentialité : www.lockhaccp.fr/politique-confidentialite.",
  ],
};

export const CGV: Article[] = [
  {
    titre: "Objet et clients concernés",
    paragraphes: [
      "Ces conditions s'appliquent à toutes les ventes de matériel et d'étiquettes faites par LockHACCP depuis son application et son espace web. Elles sont réservées aux clients professionnels qui ont un abonnement LockHACCP actif, pour les besoins de leur activité.",
      "Toute commande vaut acceptation de ces conditions, dans la version affichée au moment de la commande.",
    ],
  },
  {
    titre: "Commande",
    paragraphes: [
      "Le client choisit son matériel, indique l'adresse de livraison, accepte ces conditions puis paie. La vente est conclue lorsque le paiement est accepté. Une confirmation est envoyée par e-mail.",
      "LockHACCP peut annuler une commande et la rembourser intégralement si le matériel n'est plus disponible ou si l'adresse ne peut pas être livrée.",
    ],
  },
  {
    titre: "Prix et paiement",
    paragraphes: [
      "Les prix sont affichés en euros hors taxes. La TVA au taux en vigueur s'ajoute au moment du paiement. La livraison en France métropolitaine est comprise dans le prix du matériel. Les étiquettes commandées seules peuvent être soumises à des frais de livraison, affichés avant le paiement.",
      "Le paiement se fait à la commande, par carte bancaire ou en plusieurs fois avec Klarna, sous réserve de l'accord de Klarna. Une facture est émise pour chaque commande.",
      "Toute somme non payée à l'échéance entraîne, sans rappel préalable, des pénalités égales à trois fois le taux d'intérêt légal et une indemnité forfaitaire de recouvrement de 40 €.",
    ],
  },
  {
    titre: "Livraison",
    paragraphes: [
      "Le matériel est livré en France métropolitaine, Corse comprise, à l'adresse indiquée par le client, sous 7 jours après le paiement. LockHACCP prévient le client de tout retard. Si la livraison n'a pas eu lieu 30 jours après le paiement, le client peut annuler sa commande et être remboursé.",
      "Le client vérifie le colis à sa réception. Un colis abîmé ou incomplet doit faire l'objet de réserves auprès du transporteur dans les 3 jours, et être signalé à LockHACCP avec des photos.",
    ],
  },
  {
    titre: "Propriété",
    paragraphes: [
      "Le matériel vendu appartient au client dès le paiement complet du prix. Les risques lui sont transférés à la livraison.",
      "La tablette est livrée verrouillée sur LockHACCP. Elle est libérée sur simple demande si le client souhaite l'utiliser autrement.",
    ],
  },
  {
    titre: "Garantie",
    paragraphes: [
      "Le matériel est garanti à compter de sa livraison : 1 an pour l'étiqueteuse, 2 ans pour la tablette, la passerelle et les capteurs. Pendant cette durée, LockHACCP répare ou remplace le matériel en panne et prend en charge les frais de retour.",
      "La garantie ne couvre pas la casse, l'oxydation due à un usage anormal, la perte, le vol, l'usure normale, les piles et les étiquettes, ni un matériel ouvert ou modifié. La garantie légale des vices cachés (articles 1641 et suivants du Code civil) s'applique dans tous les cas.",
      "La demande se fait depuis l'application, page Matériel. Un bon de retour est envoyé par e-mail si le matériel doit être renvoyé.",
    ],
  },
  {
    titre: "Usage et responsabilité",
    paragraphes: [
      "Le matériel aide le client à tenir ses enregistrements d'hygiène. Il ne remplace ni sa vigilance ni ses obligations réglementaires. Les alertes des capteurs dépendent de l'alimentation électrique, de la connexion internet et du téléphone du client.",
      "La responsabilité de LockHACCP est limitée aux dommages directs et au montant payé pour le matériel concerné, sauf faute lourde ou intentionnelle.",
    ],
  },
  {
    titre: "Fin de vie du matériel",
    paragraphes: ["Les appareils électriques usagés ne se jettent pas à la poubelle. Le client peut les déposer dans un point de collecte ou demander leur reprise lors de l'achat d'un appareil équivalent."],
  },
  DONNEES,
  PREUVE,
  DROIT,
];

export const CONDITIONS_LOCATION: Article[] = [
  {
    titre: "Objet",
    paragraphes: [
      "LockHACCP loue au client, pour les besoins de son activité professionnelle, le matériel décrit en première page. La location est réservée aux clients qui ont un abonnement LockHACCP actif. Elle fait l'objet d'un abonnement distinct, avec ses propres factures.",
    ],
  },
  {
    titre: "Durée : sans engagement",
    paragraphes: [
      "La location commence au paiement du premier loyer. Elle est conclue pour un mois ou pour un an, selon le choix du client, et se renouvelle automatiquement pour la même durée.",
      "Le client peut l'arrêter à tout moment depuis l'application, sans frais ni justification. L'arrêt prend effet à la fin de la période déjà payée. LockHACCP peut y mettre fin en prévenant le client par e-mail au moins 2 mois à l'avance ; un loyer annuel déjà payé est alors remboursé au prorata.",
    ],
  },
  {
    titre: "Lien avec l'abonnement LockHACCP",
    paragraphes: [
      "Le matériel fonctionne avec l'application LockHACCP. Si l'abonnement à l'application prend fin, quelle qu'en soit la raison, la location prend fin le même jour et le matériel doit être rendu. Le client en est averti avant de confirmer la résiliation de son abonnement.",
    ],
  },
  {
    titre: "Loyer et paiement",
    paragraphes: [
      "Le loyer est payé d'avance, chaque mois ou chaque année, par carte bancaire. Il est indiqué hors taxes ; la TVA s'ajoute. La livraison et le retour du matériel en fin de location sont compris.",
      "Un loyer commencé reste dû : quand le client arrête la location ou son abonnement LockHACCP, le loyer déjà payé n'est pas remboursé.",
      "Un changement de loyer est annoncé par e-mail au moins un mois à l'avance. Le client peut alors arrêter la location avant qu'il s'applique.",
      "Toute somme non payée à l'échéance entraîne, sans rappel préalable, des pénalités égales à trois fois le taux d'intérêt légal et une indemnité forfaitaire de recouvrement de 40 €. Si un loyer reste impayé 15 jours après un rappel par e-mail, LockHACCP peut mettre fin à la location et demander le retour du matériel.",
    ],
  },
  {
    titre: "Livraison",
    paragraphes: [
      "Le matériel est livré en France métropolitaine, Corse comprise, à l'adresse indiquée par le client, sous 7 jours après le paiement. Le client vérifie le colis à sa réception et signale tout défaut dans les 3 jours.",
    ],
  },
  {
    titre: "Propriété et utilisation",
    paragraphes: [
      "Le matériel reste la propriété de LockHACCP. Le client ne peut ni le vendre, ni le prêter, ni le sous-louer, ni le donner en garantie. Il prévient LockHACCP avant de le déplacer dans un autre établissement et en cas de saisie ou de procédure collective.",
      "Le client en a la garde dès la livraison. Il l'utilise normalement, dans son établissement, et n'ouvre pas les appareils. Il lui est conseillé de le déclarer à son assurance.",
    ],
  },
  {
    titre: "Étiquettes comprises",
    paragraphes: [
      "La location d'une étiqueteuse comprend 2 rouleaux de 1 000 étiquettes à la livraison, puis jusqu'à un rouleau de 1 000 étiquettes tous les 2 mois. LockHACCP suit le nombre d'étiquettes imprimées depuis l'application et envoie les rouleaux quand le stock baisse. Les rouleaux supplémentaires sont vendus au tarif en vigueur.",
    ],
  },
  {
    titre: "Panne",
    paragraphes: [
      "Pendant toute la location, un matériel en panne est réparé ou remplacé gratuitement, frais de port compris. La demande se fait depuis l'application, page Matériel. Le matériel de remplacement suit les mêmes conditions.",
    ],
  },
  {
    titre: "Casse, perte, vol",
    paragraphes: [
      "La casse, la perte et le vol sont à la charge du client. Le montant dû par appareil est son prix d'achat hors taxes, diminué d'un trente-sixième par mois écoulé depuis la livraison, sans descendre sous 20 % de ce prix.",
      "Prix d'achat retenus : étiqueteuse 269 €, tablette 299 €, passerelle 199 €, capteur 79 €.",
    ],
  },
  {
    titre: "Changement de matériel",
    paragraphes: [
      "Le client peut ajouter du matériel ou passer à un pack. Un nouveau contrat remplace alors l'ancien : le matériel déjà en place y est repris, seul le matériel manquant est livré, et la part du loyer déjà payée et non utilisée est déduite des factures suivantes.",
    ],
  },
  {
    titre: "Fin de location et retour",
    paragraphes: [
      "En fin de location, LockHACCP envoie au client, par e-mail, un bon de retour prépayé. Le client emballe le matériel avec ses accessoires, colle le bon sur le carton et le dépose dans les 14 jours. Le retour se fait au siège de LockHACCP, 20 Ancien Chemin des Vallergues, 06400 Cannes.",
      "L'usure normale est acceptée. Un matériel cassé, incomplet ou non rendu 30 jours après la fin de la location est facturé selon l'article « Casse, perte, vol ».",
    ],
  },
  {
    titre: "Responsabilité",
    paragraphes: [
      "Le matériel aide le client à tenir ses enregistrements d'hygiène. Il ne remplace ni sa vigilance ni ses obligations réglementaires. Les alertes des capteurs dépendent de l'alimentation électrique, de la connexion internet et du téléphone du client.",
      "La responsabilité de LockHACCP est limitée aux dommages directs et à 12 mois de loyer, sauf faute lourde ou intentionnelle.",
    ],
  },
  DONNEES,
  PREUVE,
  DROIT,
];
