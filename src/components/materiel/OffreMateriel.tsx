// Grille du matériel LockHACCP (étiqueteuse, tablette, capteurs) et des packs, à l'achat
// ou en location. Utilisée sur /materiel et /tarifs ; l'encart de prix sert aux pages
// de fonctionnalités. Montants : src/lib/materiel.ts.
import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Printer, Radio, Sparkles, Tablet, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPriceEUR, MENTION_TVA } from "@/lib/launch";
import {
  CONDITIONS,
  EQUIPEMENTS,
  LOCATION_EN_BREF,
  MATERIEL_COMMANDE_EN_LIGNE,
  PACKS,
  REMISE_LOCATION_ANNUELLE_POURCENT,
  equipement,
  lienCommandeMateriel,
  loyer,
  prixPack,
  remiseMaxPacks,
  type Facturation,
  type IdEquipement,
  type IdPack,
  type ModeMateriel,
} from "@/lib/materiel";

export const ICONES_MATERIEL: Record<IdEquipement, LucideIcon> = {
  etiqueteuse: Printer,
  tablette: Tablet,
  "kit-capteurs": Radio,
};

const NOMS_COURTS: Record<IdEquipement, string> = {
  etiqueteuse: "Étiqueteuse",
  tablette: "Tablette",
  "kit-capteurs": "Kit capteurs",
};

const LIBELLE_ACTION = MATERIEL_COMMANDE_EN_LIGNE ? "Commander" : "Demander un devis";

/** Lien vers la demande de devis (ou l'app, une fois la commande en ligne ouverte). */
function LienDevis({
  choix,
  mode,
  facturation,
  children,
  className,
}: {
  choix?: IdEquipement | IdPack;
  mode?: ModeMateriel;
  facturation?: Facturation;
  children?: ReactNode;
  className?: string;
}) {
  const lien = lienCommandeMateriel(choix, mode, undefined, facturation);
  const contenu = children ?? lien.libelle;
  return lien.externe ? (
    <a href={lien.href} className={className}>
      {contenu}
    </a>
  ) : (
    <Link to={lien.href} className={className}>
      {contenu}
    </Link>
  );
}

/** Choix Achat / Location : pastille qui glisse sous l'option choisie. */
export function BasculeMode({ valeur, onChange }: { valeur: ModeMateriel; onChange: (m: ModeMateriel) => void }) {
  const options = [
    { valeur: "achat", libelle: "Achat", detail: null },
    { valeur: "location", libelle: "Location", detail: "sans achat de départ" },
  ] as const;
  return (
    <div role="group" aria-label="Achat ou location" className="relative inline-grid grid-cols-2 rounded-full border border-border/80 bg-white/90 p-1.5 shadow-sm">
      <span
        aria-hidden="true"
        className={`absolute inset-y-1.5 left-1.5 w-[calc(50%-0.375rem)] rounded-full bg-primary shadow-[0_8px_20px_-8px_hsl(211_100%_26%/0.7)] transition-transform duration-300 ease-out ${
          valeur === "location" ? "translate-x-full" : ""
        }`}
      />
      {options.map((o) => (
        <button
          key={o.valeur}
          type="button"
          aria-pressed={valeur === o.valeur}
          onClick={() => onChange(o.valeur)}
          className={`relative z-10 flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-semibold transition-colors sm:gap-2 sm:px-7 ${
            valeur === o.valeur ? "text-white" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {o.libelle}
          {o.detail && (
            <span
              className={`hidden whitespace-nowrap rounded-full px-2 py-0.5 text-[0.7rem] font-bold sm:inline ${
                valeur === o.valeur ? "bg-secondary text-secondary-foreground" : "bg-secondary-light text-secondary-texte"
              }`}
            >
              {o.detail}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

/** Choix Annuel / Mensuel pour la location : l'annuel en premier, avec sa remise. */
export function BasculeFacturation({ valeur, onChange }: { valeur: Facturation; onChange: (f: Facturation) => void }) {
  const options = [
    { valeur: "annuel", libelle: "Annuel", detail: `−${REMISE_LOCATION_ANNUELLE_POURCENT} %` },
    { valeur: "mensuel", libelle: "Mensuel", detail: null },
  ] as const;
  return (
    <div role="group" aria-label="Location payée à l'année ou au mois" className="relative inline-grid grid-cols-2 rounded-full border border-border/80 bg-white/90 p-1 shadow-sm">
      <span
        aria-hidden="true"
        className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-foreground/90 transition-transform duration-300 ease-out ${
          valeur === "mensuel" ? "translate-x-full" : ""
        }`}
      />
      {options.map((o) => (
        <button
          key={o.valeur}
          type="button"
          aria-pressed={valeur === o.valeur}
          onClick={() => onChange(o.valeur)}
          className={`relative z-10 flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-colors sm:px-5 ${
            valeur === o.valeur ? "text-white" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {o.libelle}
          {o.detail && (
            <span
              className={`rounded-full px-1.5 py-0.5 text-[0.65rem] font-bold ${
                valeur === o.valeur ? "bg-secondary text-secondary-foreground" : "bg-secondary-light text-secondary-texte"
              }`}
            >
              {o.detail}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

/** Prix en grand : « 269€ HT » ou « 14,90€ HT /mois ». */
function Prix({ montant, mode, clair = false, taille = "text-4xl" }: { montant: number; mode: ModeMateriel; clair?: boolean; taille?: string }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-1.5">
      <span className={`font-heading ${taille} font-extrabold tracking-tight ${clair ? "text-white" : "text-foreground"}`}>
        {formatPriceEUR(montant)}
      </span>
      <span className={`text-sm font-semibold ${clair ? "text-white/70" : "text-muted-foreground"}`}>
        HT{mode === "location" ? " /mois" : ""}
      </span>
    </p>
  );
}

function CarteEquipement({ id, mode, facturation }: { id: IdEquipement; mode: ModeMateriel; facturation: Facturation }) {
  const e = equipement(id);
  const Icone = ICONES_MATERIEL[id];
  const l = loyer(e.location, facturation);
  const annuel = loyer(e.location, "annuel");
  return (
    <article className="flex flex-col rounded-[2rem] border border-border/80 bg-white/90 p-7 shadow-[0_30px_70px_-45px_hsl(211_100%_20%/0.45)] sm:p-8">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-light text-primary">
        <Icone className="h-6 w-6" />
      </span>
      <h3 className="mt-6 font-heading text-xl font-bold text-foreground">{e.nom}</h3>
      <p className="mt-2 text-muted-foreground">{e.accroche}</p>
      <div className="mt-6">
        <Prix montant={mode === "achat" ? e.achat : l.parMois} mode={mode} />
        {mode === "location" && (
          <p className="mt-1 text-sm font-medium text-secondary-texte">
            {l.parAn !== null
              ? `soit ${formatPriceEUR(l.parAn)} HT par an au lieu de ${formatPriceEUR(e.location * 12)}`
              : `ou ${formatPriceEUR(annuel.parMois)} HT/mois en payant à l'année`}
          </p>
        )}
        <p className="mt-1 text-sm text-muted-foreground">
          {mode === "achat"
            ? `ou dès ${formatPriceEUR(annuel.parMois)} HT/mois en location annuelle`
            : `ou ${formatPriceEUR(e.achat)} HT à l'achat`}
        </p>
      </div>
      <ul className="mt-6 flex-1 space-y-2.5 border-t border-border/80 pt-6 text-sm">
        {e.inclus.map((p) => (
          <li key={p} className="flex items-start gap-2.5 text-foreground">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={3} />
            {p}
          </li>
        ))}
      </ul>
      <div className="mt-7 flex flex-col items-start gap-3">
        <Button variant="hero" asChild className="group w-full">
          <LienDevis choix={id} mode={mode} facturation={facturation}>
            {LIBELLE_ACTION}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </LienDevis>
        </Button>
        <Link to={e.lien.to} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
          {e.lien.libelle}
        </Link>
      </div>
    </article>
  );
}

function CartePack({ id, mode, facturation }: { id: IdPack; mode: ModeMateriel; facturation: Facturation }) {
  const pack = PACKS.find((p) => p.id === id)!;
  const { prix, separement, economie, parAn } = prixPack(pack, mode, facturation);
  const v = !!pack.vedette;
  const doux = v ? "text-white/70" : "text-muted-foreground";
  return (
    <article
      className={`relative flex flex-col overflow-hidden rounded-[1.75rem] p-6 ${
        v
          ? "bg-primary text-white shadow-[0_40px_80px_-40px_hsl(211_100%_26%/0.8)] ring-2 ring-secondary/70"
          : "border border-border/80 bg-white/90"
      }`}
    >
      {v && <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-secondary/25 blur-3xl" />}
      <div className="relative flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-2">
          <h3 className={`font-heading text-lg font-bold ${v ? "text-white" : "text-foreground"}`}>{pack.nom}</h3>
          {v && (
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[0.7rem] font-bold text-secondary-foreground">
              <Sparkles className="h-3 w-3" /> Le plus complet
            </span>
          )}
        </div>
        <ul className="mt-4 flex flex-wrap gap-2">
          {pack.contenu.map((c) => {
            const Icone = ICONES_MATERIEL[c];
            return (
              <li
                key={c}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                  v ? "bg-white/10 text-white" : "bg-primary-light text-primary"
                }`}
              >
                <Icone className="h-3.5 w-3.5" />
                {NOMS_COURTS[c]}
              </li>
            );
          })}
        </ul>
        <div className="mt-6 flex-1">
          <Prix montant={prix} mode={mode} clair={v} taille="text-[2.1rem]" />
          <p className={`mt-1 text-sm ${doux}`}>
            au lieu de <span className="line-through">{formatPriceEUR(separement)}</span>
            {mode === "location" ? "/mois" : ""}
            {parAn !== null && <span className="block">soit {formatPriceEUR(parAn)} HT par an</span>}
          </p>
          <p className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${v ? "bg-secondary text-secondary-foreground" : "bg-secondary-light text-secondary-texte"}`}>
            {formatPriceEUR(economie)} HT économisés{mode === "achat" ? "" : parAn !== null ? " par an" : " chaque mois"}
          </p>
        </div>
        <LienDevis
          choix={id}
          mode={mode}
          facturation={facturation}
          className={`group mt-6 inline-flex items-center gap-1.5 text-sm font-semibold ${v ? "text-white underline underline-offset-4" : "text-primary"}`}
        >
          {MATERIEL_COMMANDE_EN_LIGNE ? "Commander ce pack" : "Demander ce pack"}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </LienDevis>
      </div>
    </article>
  );
}

/** Grille complète : bascule achat/location, les trois équipements, les packs et les conditions. */
export function GrilleMateriel({ modeInitial = "location" as ModeMateriel }: { modeInitial?: ModeMateriel }) {
  const [mode, setMode] = useState<ModeMateriel>(modeInitial);
  const [facturation, setFacturation] = useState<Facturation>("annuel");
  return (
    <div>
      <div className="flex flex-col items-center gap-3">
        <BasculeMode valeur={mode} onChange={setMode} />
        {mode === "location" && <BasculeFacturation valeur={facturation} onChange={setFacturation} />}
      </div>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        {mode === "location"
          ? facturation === "annuel"
            ? `Loyer payé à l'année : ${REMISE_LOCATION_ANNUELLE_POURCENT} % de remise. ${LOCATION_EN_BREF}`
            : `Loyer payé chaque mois. ${LOCATION_EN_BREF}`
          : "Paiement en une fois ou en plusieurs fois avec Klarna. Le matériel vous appartient."}
      </p>

      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
        {EQUIPEMENTS.map((e) => (
          <CarteEquipement key={e.id} id={e.id} mode={mode} facturation={facturation} />
        ))}
      </div>

      <div className="mt-16">
        <div className="mb-8 text-center">
          <h3 className="font-heading text-[clamp(1.6rem,3vw,2.2rem)] font-extrabold tracking-[-0.02em] text-foreground">
            Les packs, jusqu'à {remiseMaxPacks()} % moins cher
          </h3>
          <p className="mt-3 text-muted-foreground">Le même matériel, réuni et préparé pour votre établissement.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PACKS.map((p) => (
            <CartePack key={p.id} id={p.id} mode={mode} facturation={facturation} />
          ))}
        </div>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2">
        {(["achat", "location"] as const).map((m) => (
          <div
            key={m}
            className={`rounded-3xl p-6 sm:p-7 ${m === mode ? "border-2 border-primary/30 bg-white" : "border border-border/80 bg-white/70"}`}
          >
            <p className="font-heading text-lg font-bold text-foreground">{CONDITIONS[m].titre}</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {CONDITIONS[m].points.map((p) => (
                <li key={p} className="flex items-start gap-2.5 text-foreground">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={3} />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        {MENTION_TVA}. Livraison comprise en France métropolitaine, sans frais de mise en service. Réservé aux abonnés
        LockHACCP.{" "}
        <Link to="/cgv" className="underline underline-offset-2 hover:text-primary">
          Conditions de vente
        </Link>{" "}
        et{" "}
        <Link to="/conditions-location" className="underline underline-offset-2 hover:text-primary">
          conditions de location
        </Link>
        .
      </p>
    </div>
  );
}

/** Encart de prix d'un équipement, pour les pages de fonctionnalités. */
export function EncartPrixMateriel({ id, titre, texte }: { id: IdEquipement; titre: string; texte: string }) {
  const e = equipement(id);
  const Icone = ICONES_MATERIEL[id];
  const [facturation, setFacturation] = useState<Facturation>("annuel");
  const l = loyer(e.location, facturation);
  return (
    <section className="py-12 lg:py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 overflow-hidden rounded-[2rem] border border-border/80 bg-white/90 shadow-[0_30px_70px_-45px_hsl(211_100%_20%/0.45)] lg:grid-cols-12">
          <div className="p-8 sm:p-10 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-light px-3 py-1.5 text-sm font-semibold text-primary">
              <Icone className="h-4 w-4" />
              Matériel LockHACCP
            </span>
            <h2 className="mt-5 font-heading text-[clamp(1.7rem,3.2vw,2.4rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground">
              {titre}
            </h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">{texte}</p>
            <ul className="mt-6 grid gap-2.5 text-sm sm:grid-cols-2">
              {e.inclus.map((p) => (
                <li key={p} className="flex items-start gap-2.5 text-foreground">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={3} />
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative overflow-hidden bg-[hsl(211_100%_13%)] p-8 text-white sm:p-10 lg:col-span-5">
            <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-secondary/25 blur-3xl" />
            <div className="relative">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold uppercase tracking-wider text-white/60">En location</p>
                <BasculeFacturation valeur={facturation} onChange={setFacturation} />
              </div>
              <p className="mt-2 flex items-baseline gap-1.5">
                <span className="font-heading text-5xl font-extrabold tracking-tight text-secondary">{formatPriceEUR(l.parMois)}</span>
                <span className="text-sm font-semibold text-white/70">HT /mois</span>
              </p>
              <p className="mt-1 text-sm text-white/75">
                {l.parAn !== null
                  ? `soit ${formatPriceEUR(l.parAn)} HT par an, ${REMISE_LOCATION_ANNUELLE_POURCENT} % de remise`
                  : `ou ${formatPriceEUR(loyer(e.location, "annuel").parMois)} HT/mois en payant à l'année`}
              </p>
              <p className="mt-2 text-xs text-white/60">{LOCATION_EN_BREF}</p>
              <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-white/60">Ou à l'achat</p>
              <Prix montant={e.achat} mode="achat" clair taille="text-3xl" />
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
                <Button variant="accent" asChild className="group">
                  <LienDevis choix={id} mode="location" facturation={facturation}>
                    {LIBELLE_ACTION}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </LienDevis>
                </Button>
                <Link to="/materiel" className="text-sm font-semibold text-white underline underline-offset-4">
                  Voir les packs
                </Link>
              </div>
              <p className="mt-5 text-xs text-white/55">{MENTION_TVA}. Livraison comprise.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
