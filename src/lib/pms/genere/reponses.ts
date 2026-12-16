// FICHIER GÉNÉRÉ par lockhaccp/scripts/pms/synchroniser_vitrine.ts — ne pas modifier.
// Réponses du questionnaire 2026.5 (16/12/2026) : options proposées à chaque
// métier, cases cochées d'avance, conversion des réponses du référentiel 2026.4
// et réponses « complétées » pour le dossier.
//
// Le questionnaire ne demande plus la liste des équipements froids, des
// friteuses ni le détail des zones : le dossier (tableau HACCP, fiches de
// température, d'huile et de nettoyage) se construit toujours sur les listes
// `equipements.froids`, `equipements.friteuses` et `nettoyage.zones`, déduites
// ici des réponses simples. L'app, elle, fournit ses vraies listes : rien n'est
// alors déduit (une liste déjà présente est gardée telle quelle).
import { TYPES_EQUIPEMENTS_FROIDS } from "./equipements";
import { PREPARATIONS } from "./questions";
import { ZONES_PROPOSEES } from "./suggestions";
import type { ElementListe, MetierId, OptionQuestion, Question, Reponses } from "./types";

/** Options d'une question proposées à ce métier. */
export function optionsPourMetier(q: Pick<Question, "options">, metier: MetierId): OptionQuestion[] {
  return (q.options ?? []).filter((o) => !o.metiers || o.metiers.includes(metier));
}

/** Cases cochées d'avance pour ce métier. */
export function cochesParDefaut(q: Pick<Question, "options">, metier: MetierId): string[] {
  return optionsPourMetier(q, metier).filter((o) => o.cochee?.includes(metier)).map((o) => o.valeur);
}

const consigne = (type: string) => {
  const t = TYPES_EQUIPEMENTS_FROIDS.find((x) => x.type === type)!;
  return { ...(t.consigneMin !== undefined ? { consigne_min: t.consigneMin } : {}), consigne_max: t.consigneMax };
};

/** Lignes génériques du PMS quand le client répond « oui » (il précise ses appareils dans l'app). */
export const REFRIGERATEUR_GENERIQUE: ElementListe = { nom: "Réfrigérateur", type: "refrigerateur", ...consigne("refrigerateur") };
export const CONGELATEUR_GENERIQUE: ElementListe = { nom: "Congélateur", type: "congelateur", ...consigne("congelateur") };
export const FRITEUSE_GENERIQUE: ElementListe = { nom: "Friteuse" };

/** Zones cochées → zones du plan de nettoyage, avec les surfaces habituelles de chacune. */
export function zonesStandard(metier: MetierId, noms: string[]): ElementListe[] {
  return ZONES_PROPOSEES[metier]
    .filter((z) => noms.includes(z.nom))
    .map((z) => ({
      nom: z.nom,
      surfaces: z.surfaces.filter((s) => s.courante).map((s) => ({ nom: s.nom, frequence: s.frequence })),
    }));
}

/**
 * Listes du dossier déduites des réponses simples (plus posées en 2026.5) :
 * le référentiel peut toujours les citer dans ses conditions.
 */
export const LISTES_DEDUITES: Record<string, { type: string; depuis: string[] }> = {
  "equipements.froids": { type: "liste_equipements_froids", depuis: ["equipements.refrigerateur", "equipements.congelateur"] },
  "equipements.friteuses": { type: "liste_friteuses", depuis: ["equipements.friteuse"] },
  "nettoyage.zones": { type: "liste_zones", depuis: ["nettoyage.zones_cochees"] },
};

const estListe = (v: unknown): v is ElementListe[] => Array.isArray(v) && v.every((e) => typeof e === "object" && e !== null);

/**
 * Réponses utilisées pour composer le dossier : les listes déduites des
 * réponses simples, sauf si elles sont déjà fournies (app, anciens PMS).
 */
export function completerReponses(r: Reponses): Reponses {
  const c: Reponses = { ...r };
  if (!estListe(r["equipements.froids"]) && ("equipements.refrigerateur" in r || "equipements.congelateur" in r)) {
    c["equipements.froids"] = [
      ...(r["equipements.refrigerateur"] === true ? [REFRIGERATEUR_GENERIQUE] : []),
      ...(r["equipements.congelateur"] === true ? [CONGELATEUR_GENERIQUE] : []),
    ];
  }
  if (!estListe(r["equipements.friteuses"]) && "equipements.friteuse" in r) {
    c["equipements.friteuses"] = r["equipements.friteuse"] === true ? [FRITEUSE_GENERIQUE] : [];
  }
  if (!estListe(r["nettoyage.zones"]) && Array.isArray(r["nettoyage.zones_cochees"])) {
    c["nettoyage.zones"] = zonesStandard(r.metier, r["nettoyage.zones_cochees"] as string[]);
  }
  return c;
}

const POSITIFS = new Set(["refrigerateur", "chambre_froide_positive", "vitrine_refrigeree", "vitrine_poisson", "cave_affinage"]);
const NEGATIFS = new Set(["congelateur", "chambre_froide_negative", "conservateur_glaces"]);

/**
 * Réponses du référentiel 2026.4 (une question oui/non par préparation, listes
 * d'équipements et de zones, organisation, adresse) → réponses 2026.5.
 * Sert aux pages restées ouvertes pendant la mise à jour, aux PMS déjà
 * enregistrés (relance, app) et aux réponses gardées par l'app. Les réponses
 * déjà au format 2026.5 sont rendues telles quelles.
 */
export function migrerReponses<T extends Record<string, unknown>>(brutes: T): T {
  const anciennes = Object.keys(brutes).some((k) =>
    (k.startsWith("prep.") && k !== "prep.activites" && k !== "prep.poisson_cru_assaini") ||
    k === "activite.livre_collectivites"
  );
  const r: Record<string, unknown> = { ...brutes };
  if (anciennes && !Array.isArray(r["prep.activites"])) {
    const cochees: string[] = [];
    for (const o of PREPARATIONS) {
      const cle = o.valeur === "livre_collectivites" ? "activite.livre_collectivites" : `prep.${o.valeur}`;
      if (r[cle] === true) cochees.push(o.valeur);
    }
    r["prep.activites"] = cochees;
  }
  for (const k of Object.keys(r)) {
    if ((k.startsWith("prep.") && k !== "prep.activites" && k !== "prep.poisson_cru_assaini") || k === "activite.livre_collectivites") {
      delete r[k];
    }
  }
  if (estListe(r["equipements.froids"])) {
    const types = (r["equipements.froids"] as ElementListe[]).map((e) => String(e.type ?? ""));
    if (!("equipements.refrigerateur" in r)) r["equipements.refrigerateur"] = types.some((t) => POSITIFS.has(t));
    if (!("equipements.congelateur" in r)) r["equipements.congelateur"] = types.some((t) => NEGATIFS.has(t));
  }
  if (estListe(r["equipements.friteuses"]) && !("equipements.friteuse" in r)) {
    r["equipements.friteuse"] = (r["equipements.friteuses"] as ElementListe[]).length > 0;
  }
  if (anciennes) {
    // En 2026.4 une liste laissée vide n'était pas envoyée : pas d'appareil.
    for (const k of ["equipements.refrigerateur", "equipements.congelateur", "equipements.friteuse"]) {
      if (!(k in r)) r[k] = false;
    }
  }
  if (estListe(r["nettoyage.zones"]) && !("nettoyage.zones_cochees" in r)) {
    // Seules les zones du catalogue du métier sont des cases ; les zones
    // ajoutées à la main restent dans `nettoyage.zones` (dossier).
    const connues = new Set((ZONES_PROPOSEES[r.metier as MetierId] ?? []).map((z) => z.nom));
    r["nettoyage.zones_cochees"] = (r["nettoyage.zones"] as ElementListe[]).map((z) => z.nom).filter((n) => connues.has(n));
  }
  return r as T;
}
