// Générateurs déjà utilisés par le visiteur, gardés dans son navigateur
// (clé « lockhaccp-generes ») pour la page /outils-gratuits : chaque carte y
// affiche « fait » ou « à faire ». Rien n'est envoyé au serveur.
import type { IdGenerateur } from "./pages";

export const CLE_GENERES = "lockhaccp-generes";
const IDS: readonly IdGenerateur[] = ["pms", "affichages", "duerp"];

export type Generes = Partial<Record<IdGenerateur, string>>;

function stockage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

/** Date (ISO) de la dernière génération réussie de chaque générateur. */
export function lireGeneres(): Generes {
  const s = stockage();
  if (!s) return {};
  try {
    const brut = JSON.parse(s.getItem(CLE_GENERES) ?? "{}");
    const generes: Generes = {};
    for (const id of IDS) if (typeof brut?.[id] === "string") generes[id] = brut[id];
    return generes;
  } catch {
    return {};
  }
}

/** À appeler quand un document vient d'être généré. */
export function marquerGenere(id: IdGenerateur, quand: Date = new Date()): void {
  const s = stockage();
  if (!s) return;
  try {
    s.setItem(CLE_GENERES, JSON.stringify({ ...lireGeneres(), [id]: quand.toISOString() }));
  } catch {
    // Navigation privée ou stockage plein : la page reste utilisable sans suivi.
  }
}
