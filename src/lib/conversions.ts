// Conversions du site, signalées à Google Tag Manager (événements dans dataLayer) :
// c'est GTM qui les transmet à Google Ads (balises « Suivi des conversions Google Ads ») et à
// Google Analytics 4 (balise « GA4 - Conversions du site »), voir docs/tag-manager/README.md.
// Le site n'envoie rien directement à Google.
// Pas de fenêtre cookies : les conversions sont signalées pour tous les visiteurs
// (Consent Mode réglé sur « accordé » dans index.html).

export type Conversion =
  | "conversion_pms_commence" // 1re étape du questionnaire PMS (choix du métier)
  | "conversion_pms_genere" // dossier PMS créé avec succès
  | "conversion_affichages_commence" // 1re étape du générateur d'affichages (choix du métier)
  | "conversion_affichages_genere" // pack d'affichages créé avec succès
  | "conversion_duerp_commence" // 1re étape du générateur de DUERP (choix du métier)
  | "conversion_duerp_genere" // DUERP créé avec succès
  | "conversion_demo" // formulaire « Demander une démo » envoyé
  | "conversion_contact" // formulaire de contact envoyé (détail : formulaire = info | entreprise)
  | "conversion_inscription" // clic vers l'inscription sur app.lockhaccp.fr
  | "conversion_app" // clic vers l'App Store ou Google Play (détail : store)
  | "conversion_telephone" // clic sur un numéro de téléphone
  | "conversion_email"; // clic sur une adresse e-mail

// Conversions comptées une seule fois par chargement de page (le visiteur peut revenir en arrière).
const UNE_FOIS_PAR_PAGE = new Set<Conversion>([
  "conversion_pms_commence",
  "conversion_pms_genere",
  "conversion_affichages_commence",
  "conversion_affichages_genere",
  "conversion_duerp_commence",
  "conversion_duerp_genere",
]);
const dejaEnvoyees = new Set<Conversion>();

type FenetreDataLayer = { dataLayer?: unknown[] };
const fenetre = () => (typeof window !== "undefined" ? (window as FenetreDataLayer) : undefined);

export function signalerConversion(nom: Conversion, details: Record<string, string> = {}): void {
  if (UNE_FOIS_PAR_PAGE.has(nom) && dejaEnvoyees.has(nom)) return;
  const w = fenetre();
  if (!w) return;
  dejaEnvoyees.add(nom);
  (w.dataLayer ??= []).push({ event: nom, ...details });
}

const HOTES_STORES: Record<string, string> = { "apps.apple.com": "app_store", "play.google.com": "google_play" };
const HOTE_INSCRIPTION = "app.lockhaccp.fr";

/**
 * Conversion correspondant à un lien cliqué, ou null. Les liens marqués
 * data-suivi="connexion" (clients existants qui se connectent) ne comptent pas.
 */
export function conversionPourLien(
  href: string,
  suivi: string | null,
): { nom: Conversion; details?: Record<string, string> } | null {
  if (suivi === "connexion") return null;
  if (href.startsWith("tel:")) return { nom: "conversion_telephone" };
  if (href.startsWith("mailto:")) return { nom: "conversion_email" };
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  if (url.hostname === HOTE_INSCRIPTION) return { nom: "conversion_inscription" };
  const store = HOTES_STORES[url.hostname];
  return store ? { nom: "conversion_app", details: { store } } : null;
}

/** Suit les clics sur tous les liens du site (inscription, stores, téléphone, e-mail). */
export function suivreClicsConversions(): void {
  document.addEventListener(
    "click",
    (e) => {
      const lien = (e.target as Element | null)?.closest?.("a[href]");
      if (!(lien instanceof HTMLAnchorElement)) return;
      const conversion = conversionPourLien(lien.href, lien.getAttribute("data-suivi"));
      if (conversion) signalerConversion(conversion.nom, conversion.details);
    },
    { capture: true },
  );
}

export function reinitialiserPourTests(): void {
  dejaEnvoyees.clear();
}
