// Page de fin du générateur : ce que le dossier papier demande au quotidien, d'après les
// réponses du visiteur, face à ce que fait l'application. Les fréquences reprennent celles
// des fiches du dossier (supabase/functions/_shared/pms/registres.ts) : une fiche par
// équipement froid, par zone et par friteuse, la réception notée à chaque livraison.
import type { LigneComparatif } from "@/components/accueil/ComparatifPapier";
import { completerReponses } from "./genere/reponses";
import type { ElementListe, Reponses } from "./genere/types";

export interface BilanPapier {
  froids: number;
  zones: number;
  friteuses: number;
}

const liste = (v: unknown): ElementListe[] => (Array.isArray(v) ? (v as ElementListe[]) : []);

export function bilanPapier(reponses: Reponses): BilanPapier {
  // 2026.5 : réfrigérateur, congélateur et friteuse en oui/non, zones cochées →
  // mêmes lignes que dans le dossier.
  const r = completerReponses(reponses);
  return {
    froids: liste(r["equipements.froids"]).length,
    zones: liste(r["nettoyage.zones"]).length,
    friteuses: liste(r["equipements.friteuses"]).length,
  };
}

/** Phrase d'accroche : le nombre de fiches du dossier, ou une formule générale s'il est inconnu. */
export function phraseFiches(fiches: number): string {
  if (fiches > 1) return `Votre dossier contient ${fiches} fiches de traçabilité à imprimer et à remplir à la main, jour après jour.`;
  return "Votre dossier contient des fiches de traçabilité à imprimer et à remplir à la main, jour après jour.";
}

/** Face-à-face « vos fiches papier / l'application », ligne par ligne. */
export function lignesComparatif(b: BilanPapier): LigneComparatif[] {
  const lignes: LigneComparatif[] = [
    {
      critere: "Températures",
      papier:
        b.froids > 1
          ? `${b.froids} relevés à noter à la main chaque jour, une fiche par équipement froid.`
          : "Un relevé à noter à la main chaque jour, sur la fiche du mois.",
      application: "Un rappel chaque matin. La limite à ne pas dépasser est affichée à chaque relevé.",
    },
    {
      critere: "Relevé trop haut",
      papier: "À noter dans la marge, avec ce que vous avez fait. Souvent oublié.",
      application: "L'application demande aussitôt la mesure corrective et l'enregistre.",
    },
    {
      critere: "Nettoyage",
      papier:
        b.zones > 1
          ? `${b.zones} zones à cocher et à signer chaque jour, une fiche par zone.`
          : "Les surfaces à cocher et à signer chaque jour, sur la fiche du mois.",
      application: "Les surfaces se cochent sur le téléphone : date, heure et auteur sont enregistrés.",
    },
  ];
  if (b.friteuses > 0) {
    lignes.push({
      critere: "Huile de friture",
      papier:
        b.friteuses > 1
          ? `L'huile de vos ${b.friteuses} friteuses à contrôler et à noter à chaque utilisation.`
          : "L'huile de votre friteuse à contrôler et à noter à chaque utilisation.",
      application: "Le contrôle de l'huile s'enregistre dans l'application, avec le suivi de la journée.",
    });
  }
  lignes.push(
    {
      critere: "Livraisons",
      papier: "Chaque livraison à noter, les bons de livraison et les étiquettes à classer.",
      application: "Le bon de livraison est pris en photo : le fournisseur et les produits sont reconnus.",
    },
    {
      critere: "Jour du contrôle",
      papier: "Retrouver les bonnes fiches dans le classeur, devant l'inspecteur.",
      application: "Tout l'historique en quelques secondes, avec un rapport de contrôle en PDF.",
    },
  );
  return lignes;
}
