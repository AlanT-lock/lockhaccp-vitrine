// /outils-gratuits : les générateurs gratuits du site réunis sur une page.
// Catalogue (une carte par générateur) et suivi du visiteur : chaque carte
// affiche « fait » ou « à faire » d'après les générations réussies dans ce
// navigateur (lib/generateurs/suivi), lues après le montage (pages pré-rendues).
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, CircleDashed, ClipboardCheck, FileWarning, Gift, Megaphone, type LucideIcon } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Seo } from "@/components/Seo";
import { FaqSection } from "@/components/FaqSection";
import { Surtitre, TITRE_H2 } from "@/components/design/elements";
import { type IdGenerateur, PAGES_GENERATEURS } from "@/lib/generateurs/pages";
import { type Generes, lireGeneres } from "@/lib/generateurs/suivi";
import { faqJsonLd } from "@/lib/seo-jsonld";

const ICONES: Record<IdGenerateur, LucideIcon> = { pms: ClipboardCheck, affichages: Megaphone, duerp: FileWarning };

const FAQ_OUTILS = [
  {
    question: "Ces outils sont-ils vraiment gratuits ?",
    answer:
      "Oui. Vous répondez aux questions, vous recevez vos documents en PDF par e-mail, sans carte bancaire ni abonnement. Ils sont proposés par LockHACCP, l'application qui remplace les registres papier de l'hygiène (températures, nettoyage, traçabilité).",
  },
  {
    question: "Dans quel ordre les faire ?",
    answer:
      "Commencez par le Plan de Maîtrise Sanitaire, exigé de tout établissement qui manipule des denrées. Faites ensuite vos affichages obligatoires, puis le document unique (DUERP) dès que vous avez un salarié, apprenti ou stagiaire compris.",
  },
  {
    question: "Faut-il tout ressaisir à chaque fois ?",
    answer:
      "Non. Votre métier, vos coordonnées et votre effectif sont gardés dans votre navigateur et repris d'un outil à l'autre. Seul votre accord pour l'envoi est redemandé à chaque document.",
  },
  {
    question: "Qui a conçu le contenu ?",
    answer:
      "Le contenu est conçu avec SF FORMATION, organisme de formation à l'hygiène alimentaire certifié Qualiopi, à partir des textes en vigueur (règlement européen, Code du travail, Code de la santé publique). Les références sont indiquées sur chaque document.",
  },
];

function useGeneres(): Generes {
  const [generes, setGeneres] = useState<Generes>({});
  useEffect(() => setGeneres(lireGeneres()), []);
  return generes;
}

function Pastille({ fait }: { fait: boolean }) {
  return fait ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
      <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" /> Fait
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-primary/5 px-2.5 py-0.5 text-xs font-semibold text-primary ring-1 ring-inset ring-primary/20">
      <CircleDashed className="h-3.5 w-3.5" aria-hidden="true" /> À faire
    </span>
  );
}

/** Carte « Votre dossier » du haut de page : où en est le visiteur. */
function VotreDossier({ generes }: { generes: Generes }) {
  const faits = PAGES_GENERATEURS.filter((p) => generes[p.id]).length;
  const prochain = PAGES_GENERATEURS.find((p) => !generes[p.id]);
  return (
    <div className="rounded-[2rem] border border-white/80 bg-white/95 p-6 text-foreground shadow-[0_40px_80px_-40px_hsl(225_50%_10%/0.7)] sm:p-8">
      <p className="font-heading text-xl font-extrabold tracking-[-0.02em]">Votre dossier de conformité</p>
      <p className="mt-1 text-sm text-muted-foreground">
        {faits === PAGES_GENERATEURS.length
          ? "Tout est fait. Pensez à mettre vos documents à jour quand votre activité change."
          : `${faits} document${faits > 1 ? "s" : ""} sur ${PAGES_GENERATEURS.length}`}
      </p>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0}
        aria-valuemax={PAGES_GENERATEURS.length} aria-valuenow={faits} aria-label="Documents faits">
        <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${(faits / PAGES_GENERATEURS.length) * 100}%` }} />
      </div>
      <ol className="mt-5 space-y-3">
        {PAGES_GENERATEURS.map((p, i) => (
          <li key={p.id} className="flex items-center justify-between gap-3">
            <Link to={p.chemin} className="min-w-0 text-sm font-semibold hover:text-primary">
              <span className="mr-2 text-muted-foreground">{i + 1}.</span>
              {p.titre}
            </Link>
            <Pastille fait={Boolean(generes[p.id])} />
          </li>
        ))}
      </ol>
      {prochain && (
        <Link to={prochain.chemin}
          className="group mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-primary/90">
          {prochain.action}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      )}
      <p className="mt-4 text-xs text-muted-foreground">Suivi gardé dans ce navigateur uniquement.</p>
    </div>
  );
}

const OutilsGratuits = () => {
  const generes = useGeneres();

  return (
    <div className="min-h-screen">
      <Seo
        title="Outils gratuits restaurant : PMS, affichages, DUERP"
        description="Les documents obligatoires de votre restaurant, gratuits et déjà remplis : Plan de Maîtrise Sanitaire, affichages obligatoires et document unique (DUERP)."
        path="/outils-gratuits"
        jsonLd={faqJsonLd(FAQ_OUTILS)}
      />
      <Navbar />
      <main id="main-content">
        <section className="relative overflow-hidden pb-16 pt-28 sm:pt-32 lg:pb-24 lg:pt-36">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#1F2653] via-[#2E4A8A] to-[#5A96D0]">
            <div className="absolute -left-32 top-10 h-[26rem] w-[26rem] rounded-full bg-[#5A96D0]/40 blur-3xl" />
            <div className="absolute -bottom-40 right-0 h-[30rem] w-[30rem] rounded-full bg-secondary/25 blur-3xl" />
          </div>
          <div className="container relative mx-auto grid grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
            <div className="min-w-0 text-white lg:col-span-7">
              <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-semibold text-white backdrop-blur">
                <Gift className="h-4 w-4" aria-hidden="true" /> Gratuit, sans carte bancaire
              </p>
              <h1 className="font-heading text-[clamp(2.2rem,4.4vw,3.5rem)] font-extrabold leading-[1.05] tracking-[-0.035em] [text-wrap:balance]">
                Les documents obligatoires de votre restaurant, <span className="text-secondary">gratuits et déjà remplis</span>
              </h1>
              <p className="mt-6 max-w-[38rem] text-lg leading-relaxed text-white/80">
                Hygiène, affichages, sécurité des salariés : répondez à quelques questions sur votre établissement et recevez
                chaque dossier en PDF par e-mail, prêt à imprimer. Vos réponses sont reprises d'un outil à l'autre.
              </p>
              <p className="mt-8 max-w-[34rem] border-l-2 border-secondary pl-4 text-sm leading-relaxed text-white/70">
                Contenu conçu avec SF FORMATION, organisme de formation à l'hygiène alimentaire certifié Qualiopi.
              </p>
            </div>
            <div className="min-w-0 lg:col-span-5">
              <VotreDossier generes={generes} />
            </div>
          </div>
        </section>

        <section aria-labelledby="les-outils" className="py-16 lg:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <Surtitre>Les outils</Surtitre>
            <h2 id="les-outils" className={TITRE_H2}>Trois dossiers, dans cet ordre</h2>
            <ol className="mt-10 grid gap-6 lg:grid-cols-3">
              {PAGES_GENERATEURS.map((p, i) => {
                const Icone = ICONES[p.id];
                const fait = Boolean(generes[p.id]);
                return (
                  <li key={p.id} className="flex flex-col rounded-3xl border border-border/80 bg-white p-6 sm:p-7">
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1F2653] via-[#3B5798] to-[#5A96D0] text-white">
                        <Icone className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <Pastille fait={fait} />
                    </div>
                    <p className="mt-5 text-sm font-semibold text-muted-foreground">Étape {i + 1} · {p.duree}</p>
                    <h3 className="mt-1 font-heading text-xl font-bold text-foreground">{p.titre}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
                    <p className="mt-4 text-sm font-semibold text-foreground">{p.pourQui}</p>
                    <ul className="mt-3 flex-1 space-y-2">
                      {p.recu.map((r) => (
                        <li key={r} className="flex gap-2 text-sm text-muted-foreground">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-secondary" strokeWidth={3} aria-hidden="true" /> {r}
                        </li>
                      ))}
                    </ul>
                    <Link to={p.chemin}
                      className={`group mt-6 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 font-semibold transition-colors ${
                        fait ? "border border-border text-foreground hover:border-primary/40" : "bg-primary text-white hover:bg-primary/90"
                      }`}>
                      {fait ? "Refaire ou mettre à jour" : `${p.action} gratuitement`}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section className="bg-[hsl(211_100%_13%)] py-16 text-white lg:py-20">
          <div className="container mx-auto grid gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
            <div className="lg:col-span-8">
              <Surtitre clair>Et ensuite ?</Surtitre>
              <h2 className="font-heading text-[clamp(1.8rem,3.4vw,2.6rem)] font-extrabold leading-[1.08] tracking-[-0.03em]">
                Vos documents sont prêts. Les relevés du quotidien, eux, se font dans l'application.
              </h2>
              <p className="mt-4 max-w-2xl text-white/75">
                Températures, nettoyage, réception des marchandises, traçabilité : LockHACCP remplace les registres papier de votre
                Plan de Maîtrise Sanitaire, sur téléphone ou tablette.
              </p>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <Link to="/application-pms"
                className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-primary transition-colors hover:bg-secondary hover:text-white">
                Découvrir l'application
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <FaqSection items={FAQ_OUTILS} title="Questions fréquentes" />
      </main>
      <Footer />
    </div>
  );
};

export default OutilsGratuits;
