// Fonctions pures du suivi de fréquentation (src/lib/analytics.ts), testables sans navigateur.
import { conversionPourLien } from "@/lib/conversions";

/** Paramètres d'adresse gardés avec la page d'arrivée (le reste est ignoré). */
const PARAMETRES_VALEUR = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gad_source",
  "gad_campaignid",
] as const;
/** Identifiants de clic publicitaire : seule leur présence compte, la valeur n'est pas gardée. */
const PARAMETRES_PRESENCE = ["gclid", "gbraid", "wbraid", "fbclid", "msclkid"] as const;

/**
 * Chaîne de requête réduite à ce qui sert à connaître la provenance de la visite :
 * « ?utm_source=google&gclid » pour « ?utm_source=google&gclid=Cj0K…&gtm_latency=1 ».
 * Chaîne vide si rien d'utile.
 */
export function parametresProvenance(search: string): string {
  let p: URLSearchParams;
  try {
    p = new URLSearchParams(search);
  } catch {
    return "";
  }
  const morceaux: string[] = [];
  for (const k of PARAMETRES_VALEUR) {
    const v = (p.get(k) ?? "").trim().slice(0, 120);
    if (v) morceaux.push(`${k}=${encodeURIComponent(v)}`);
  }
  for (const k of PARAMETRES_PRESENCE) {
    if ((p.get(k) ?? "").trim()) morceaux.push(k);
  }
  return morceaux.length ? `?${morceaux.join("&")}` : "";
}

/** Adresse d'une page telle qu'elle est comptée : sans paramètres ni « / » final. */
export function cheminNormalise(pathname: string): string {
  const sansRequete = pathname.split(/[?#]/)[0] || "/";
  return sansRequete.length > 1 ? sansRequete.replace(/\/+$/, "") || "/" : "/";
}

export type TypeClic =
  | "inscription"
  | "app_store"
  | "google_play"
  | "telephone"
  | "email"
  | "connexion"
  | "lien_interne"
  | "lien_externe"
  | "bouton";

export interface ClicDecrit {
  type: TypeClic;
  /** Texte du lien ou du bouton (80 caractères au plus). */
  libelle: string;
  /** Destination : chemin pour un lien interne, hôte + chemin pour un lien externe. */
  cible?: string;
}

const court = (s: string, max = 80) => s.replace(/\s+/g, " ").trim().slice(0, max);

/**
 * Description d'un clic sur un lien (href absolu) ou un bouton (href null).
 * `hoteSite` : hôte de la page courante, pour distinguer liens internes et externes.
 */
export function decrireClic(opts: {
  href: string | null;
  texte: string;
  suivi: string | null;
  hoteSite: string;
}): ClicDecrit {
  const libelle = court(opts.texte) || "(sans texte)";
  if (opts.href === null) return { type: "bouton", libelle };
  if (opts.suivi === "connexion") return { type: "connexion", libelle, cible: court(opts.href, 200) };
  const conversion = conversionPourLien(opts.href, opts.suivi);
  if (conversion?.nom === "conversion_telephone") return { type: "telephone", libelle };
  if (conversion?.nom === "conversion_email") return { type: "email", libelle };
  let url: URL | null = null;
  try {
    url = new URL(opts.href);
  } catch {
    url = null;
  }
  const cible = url ? court(`${url.hostname}${url.pathname}`, 200) : court(opts.href, 200);
  if (conversion?.nom === "conversion_inscription") return { type: "inscription", libelle, cible };
  if (conversion?.nom === "conversion_app") {
    return { type: conversion.details?.store === "google_play" ? "google_play" : "app_store", libelle, cible };
  }
  if (url && (url.hostname === opts.hoteSite || url.hostname === `www.${opts.hoteSite}`)) {
    return { type: "lien_interne", libelle, cible: cheminNormalise(url.pathname) };
  }
  return { type: "lien_externe", libelle, cible };
}

/** Zone de la page où se trouve l'élément cliqué : en-tête, menu, pied de page, section… */
export function zoneDe(el: Element): string | undefined {
  const marque = el.closest("[data-zone]")?.getAttribute("data-zone");
  if (marque) return court(marque, 40);
  if (el.closest("header")) return "en-tête";
  if (el.closest("nav")) return "menu";
  if (el.closest("footer")) return "pied de page";
  if (el.closest("[role=dialog]")) return "fenêtre";
  const section = el.closest("section[id]")?.getAttribute("id");
  if (section) return court(section, 40);
  const titre = el.closest("section")?.querySelector("h2")?.textContent;
  return titre ? court(titre, 40) : undefined;
}
