import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { RelatedLinks } from "@/components/RelatedLinks";
import { FaqSection } from "@/components/FaqSection";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Accent, Surtitre, TITRE_H2 } from "@/components/design/elements";
import { GrilleMateriel, ICONES_MATERIEL } from "@/components/materiel/OffreMateriel";
import { Link } from "react-router-dom";
import { ArrowRight, ClipboardList, Package, Settings2, Truck } from "lucide-react";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo-jsonld";
import { formatPriceEUR, getActivePricing, MENTION_TVA } from "@/lib/launch";
import { useMaintenant } from "@/hooks/useMaintenant";
import {
  CHEMIN_MATERIEL,
  FAQ_MATERIEL,
  MARCHE_TOUT_COMPRIS,
  PACKS,
  equipement,
  REMISE_LOCATION_ANNUELLE_POURCENT,
  exempleToutCompris,
  lienCommandeMateriel,
  loyer,
  prixPack,
} from "@/lib/materiel";

const PACK_COMPLET = PACKS.find((p) => p.id === "complet")!;
const PACK_MOINS_CHER = Math.min(...PACKS.map((p) => p.achat));

/** Bouton de demande de devis (ou de commande dans l'app une fois ouverte). */
function BoutonDevis({ variant = "hero" }: { variant?: "hero" | "accent" }) {
  const lien = lienCommandeMateriel();
  const contenu = (
    <>
      {lien.libelle}
      <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
    </>
  );
  return (
    <Button variant={variant} size="xl" asChild className="group">
      {lien.externe ? <a href={lien.href}>{contenu}</a> : <Link to={lien.href}>{contenu}</Link>}
    </Button>
  );
}

/** Visuel du hero : le pack complet, équipement par équipement, puis le prix du pack. */
function VisuelPackComplet() {
  const { prix, separement, parAn } = prixPack(PACK_COMPLET, "location", "annuel");
  return (
    <div className="relative mx-auto max-w-md">
      <div className="relative overflow-hidden rounded-[2rem] bg-[hsl(211_100%_13%)] p-7 text-white shadow-[0_40px_80px_-40px_hsl(211_100%_15%/0.9)] sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-secondary/30 blur-3xl" />
        <div className="relative">
          <p className="inline-flex items-center gap-2 text-sm text-white/70">
            <Package className="h-4 w-4 text-secondary" /> {PACK_COMPLET.nom}, en location annuelle
          </p>
          <ul className="mt-6 space-y-3">
            {PACK_COMPLET.contenu.map((id) => {
              const e = equipement(id);
              const Icone = ICONES_MATERIEL[id];
              return (
                <li key={id} className="flex items-center gap-3 rounded-2xl bg-white p-4 text-foreground">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                    <Icone className="h-5 w-5" />
                  </span>
                  <span className="flex-1 font-heading font-bold">{e.nom}</span>
                  <span className="whitespace-nowrap text-sm text-muted-foreground">{formatPriceEUR(loyer(e.location, "annuel").parMois)}/mois</span>
                </li>
              );
            })}
          </ul>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-white/15 pt-5">
            <div>
              <p className="text-sm text-white/60">
                au lieu de <span className="line-through">{formatPriceEUR(separement)}</span>
              </p>
              <p className="flex items-baseline gap-1.5">
                <span className="font-heading text-4xl font-extrabold tracking-tight text-secondary">{formatPriceEUR(prix)}</span>
                <span className="whitespace-nowrap text-sm font-semibold text-white/70">HT /mois</span>
              </p>
              <p className="text-xs text-white/60">soit {formatPriceEUR(parAn ?? 0)} HT par an</p>
            </div>
            <span className="whitespace-nowrap rounded-full bg-secondary px-3 py-1.5 text-xs font-bold text-secondary-foreground">
              −{REMISE_LOCATION_ANNUELLE_POURCENT} % à l'année
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

const ETAPES = [
  {
    icon: ClipboardList,
    titre: "Votre commande",
    texte: "Dans l'application ou l'espace web, page Matériel : vous choisissez, vous indiquez l'adresse de livraison et vous payez en ligne.",
  },
  {
    icon: Settings2,
    titre: "Préparé pour vous",
    texte: "La tablette est reliée à votre compte, les capteurs sont rattachés à votre établissement, l'étiqueteuse est prête à imprimer.",
  },
  {
    icon: Truck,
    titre: "Livré, branché, c'est parti",
    texte: "Livraison comprise en France métropolitaine, sous 7 jours. Pas de technicien, pas de frais de mise en service.",
  },
];

const Materiel = () => {
  const maintenant = useMaintenant();
  const tarif = getActivePricing(maintenant);
  const toutCompris = exempleToutCompris(tarif);

  return (
    <div className="min-h-screen">
      <Seo
        title="Matériel HACCP : étiqueteuse, tablette et capteurs"
        description={`Étiqueteuse DLC, tablette de cuisine et capteurs de température pour restaurant, à l'achat ou en location. Prix HT, livraison comprise, packs dès ${formatPriceEUR(PACK_MOINS_CHER)} HT.`}
        path={CHEMIN_MATERIEL}
        jsonLd={[
          breadcrumbJsonLd([{ name: "Accueil", path: "/" }, { name: "Matériel", path: CHEMIN_MATERIEL }]),
          faqJsonLd(FAQ_MATERIEL),
        ]}
      />
      <Navbar />

      <main>
        {/* En-tête */}
        <section className="relative overflow-hidden pb-16 pt-28 sm:pt-32 lg:pb-24 lg:pt-36">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-12 lg:gap-10">
              <div className="text-center lg:col-span-7 lg:text-left">
                <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/70 px-4 py-1.5 text-sm font-semibold text-primary shadow-sm">
                  <Package className="h-4 w-4" />
                  Matériel LockHACCP
                </p>
                <h1 className="font-heading text-[clamp(2.3rem,5.4vw,4.3rem)] font-extrabold leading-[1.04] tracking-[-0.035em] text-foreground">
                  Le matériel de votre cuisine, <Accent>prêt à l'emploi</Accent>
                </h1>
                <p className="mx-auto mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl lg:mx-0">
                  Une étiqueteuse pour vos DLC, une tablette réservée à l'hygiène, des capteurs qui surveillent vos frigos.
                  À l'achat ou en location, seuls ou en pack, livrés configurés pour votre établissement.
                </p>
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
                  <BoutonDevis />
                  <Button variant="heroOutline" size="xl" asChild>
                    <a href="#grille">Voir les prix</a>
                  </Button>
                </div>
                <p className="mt-5 text-sm text-muted-foreground">{MENTION_TVA}. Livraison comprise, sans frais de mise en service.</p>
              </div>
              <div className="lg:col-span-5">
                <VisuelPackComplet />
              </div>
            </div>
          </div>
        </section>

        {/* Grille des prix */}
        <section id="grille" className="scroll-mt-24 py-20 lg:py-28">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <Surtitre>Les prix</Surtitre>
              <h2 className={TITRE_H2}>Achetez-le ou louez-le, c'est vous qui choisissez</h2>
              <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
                Mêmes équipements, même préparation. L'achat revient moins cher sur la durée ; la location évite la dépense
                de départ et comprend le remplacement en cas de panne, sans engagement.
              </p>
            </div>
            <GrilleMateriel />
          </div>
        </section>

        {/* Comment ça se passe */}
        <section className="py-20 lg:py-28">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-14 max-w-3xl text-center">
              <Surtitre>Comment ça se passe</Surtitre>
              <h2 className={TITRE_H2}>De la commande à la première étiquette</h2>
            </div>
            <ol className="relative mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
              <span aria-hidden="true" className="absolute left-[16%] right-[16%] top-7 hidden h-px bg-gradient-to-r from-primary/10 via-primary/30 to-primary/10 md:block" />
              {ETAPES.map((e, i) => (
                <li key={e.titre} className="relative rounded-3xl border border-border/80 bg-white/80 p-7 text-center md:border-0 md:bg-transparent md:p-0">
                  <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white shadow-[0_14px_30px_-12px_hsl(211_100%_26%/0.6)]">
                    <e.icon className="h-6 w-6" />
                    <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-xs font-extrabold text-secondary-foreground">
                      {i + 1}
                    </span>
                  </span>
                  <h3 className="mt-6 font-heading text-lg font-bold text-foreground">{e.titre}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground md:px-3">{e.texte}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Tout compris */}
        <section className="py-12 lg:py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mx-auto grid max-w-5xl grid-cols-1 overflow-hidden rounded-[2rem] border border-border/80 bg-white/90 shadow-[0_30px_70px_-45px_hsl(211_100%_20%/0.45)] md:grid-cols-2">
              <div className="p-8 sm:p-10">
                <Surtitre>Tout compris</Surtitre>
                <p className="font-heading text-[clamp(1.7rem,3.2vw,2.4rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground">
                  Logiciel + tablette + étiqueteuse + capteurs
                </p>
                <p className="mt-4 leading-relaxed text-muted-foreground">
                  L'abonnement LockHACCP ({formatPriceEUR(toutCompris.annuel.abonnement)} HT par an) et le pack complet en
                  location ({formatPriceEUR(toutCompris.annuel.pack)} HT par an), payés à l'année, sans frais de mise en
                  service. Au mois : {formatPriceEUR(toutCompris.mensuel.parMois)} HT. Les offres tout compris du marché :{" "}
                  {MARCHE_TOUT_COMPRIS}.
                </p>
              </div>
              <div className="relative flex flex-col justify-center overflow-hidden bg-primary p-8 text-white sm:p-10">
                <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-secondary/30 blur-3xl" />
                <div className="relative">
                  <p className="flex items-baseline gap-1.5">
                    <span className="font-heading text-6xl font-extrabold tracking-tight">{formatPriceEUR(toutCompris.annuel.parMois)}</span>
                    <span className="font-semibold text-white/75">HT /mois</span>
                  </p>
                  <p className="mt-2 text-sm text-white/70">
                    par établissement, tout compris, en paiement annuel (soit {formatPriceEUR(toutCompris.annuel.parAn)} HT par an)
                  </p>
                  <div className="mt-7">
                    <BoutonDevis variant="accent" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <FaqSection items={FAQ_MATERIEL} title="Questions fréquentes sur le matériel" description="Ce qu'il faut savoir avant de commander." />

        <RelatedLinks
          items={[
            { to: "/tarifs", label: "Tarifs LockHACCP", description: "L'abonnement, l'offre Pro et le matériel." },
            { to: "/capteurs-connectes", label: "Capteurs connectés", description: "Vos frigos surveillés jour et nuit." },
            { to: "/fonctionnalites/etiquettes", label: "Étiquettes DLC", description: "DLC, lot et allergènes imprimés depuis le téléphone." },
            { to: "/application-pms", label: "L'application HACCP", description: "Sur téléphone, tablette ou ordinateur." },
          ]}
        />
      </main>
      <Footer />
    </div>
  );
};

export default Materiel;
