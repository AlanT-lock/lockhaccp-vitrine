// Gabarit des pages des générateurs d'affichages et de DUERP : en-tête en
// dégradé bleu (promesse à gauche, questionnaire à droite), contenu de
// référence en dessous, page de fin commune une fois le dossier généré.
import { type ReactNode, useState } from "react";
import { Check, Gift } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { FaqSection, type FaqItem } from "@/components/FaqSection";
import type { Resume } from "@/lib/generateurs/api";
import { ANCRE_QUESTIONNAIRE } from "@/lib/generateurs/ancre";
import type { DefinitionGenerateur } from "@/lib/generateurs/questionnaire";
import { AutresGenerateurs } from "./AutresGenerateurs";
import { PageFinGenerateur, type ResultatGenerateur } from "./PageFinGenerateur";
import { QuestionnaireGenerateur } from "./QuestionnaireGenerateur";

interface Props {
  g: DefinitionGenerateur;
  seo: ReactNode;
  titre: ReactNode;
  accroche: ReactNode;
  points: string[];
  titreQuestionnaire: string;
  recapitulatif: (resume: Resume) => ReactNode;
  libelleBouton: string;
  libelleEnvoi: string;
  fin: { titre: string; telechargement: string; contenu: string[]; etapes: string[] };
  faq: FaqItem[];
  titreFaq: string;
  children: ReactNode;
}

export function GabaritGenerateur(p: Props) {
  const [enCours, setEnCours] = useState(false);
  const [resultat, setResultat] = useState<ResultatGenerateur | null>(null);

  return (
    <div className={`min-h-screen ${enCours && !resultat ? "bg-background" : ""}`}>
      {p.seo}
      <Navbar />
      <main id="main-content">
        {resultat ? (
          <PageFinGenerateur generateur={p.g.id} titre={p.fin.titre} libelleTelechargement={p.fin.telechargement}
            contenu={p.fin.contenu} etapes={p.fin.etapes} resultat={resultat} />
        ) : (
          <section className={enCours ? "pb-16 pt-28 sm:pt-32 lg:pt-36" : "relative overflow-hidden pb-16 pt-28 sm:pt-32 lg:pb-24 lg:pt-36"}>
            {!enCours && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#1F2653] via-[#2E4A8A] to-[#5A96D0]">
                <div className="absolute -left-32 top-10 h-[26rem] w-[26rem] rounded-full bg-[#5A96D0]/40 blur-3xl" />
                <div className="absolute -bottom-40 right-0 h-[30rem] w-[30rem] rounded-full bg-secondary/25 blur-3xl" />
              </div>
            )}
            <div className={enCours
              ? "container mx-auto max-w-3xl px-4 sm:px-6"
              : "container relative mx-auto grid grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-start lg:gap-10 lg:px-8"}>
              {!enCours && (
                <div className="min-w-0 text-white lg:col-span-5 lg:pt-6">
                  <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-semibold text-white backdrop-blur">
                    <Gift className="h-4 w-4" /> Gratuit, sans carte bancaire
                  </p>
                  <h1 className="font-heading text-[clamp(2.2rem,4.4vw,3.5rem)] font-extrabold leading-[1.05] tracking-[-0.035em] [text-wrap:balance]">
                    {p.titre}
                  </h1>
                  <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-white/80">{p.accroche}</p>
                  <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/90">
                    {p.points.map((t) => (
                      <li key={t} className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-secondary" strokeWidth={3} aria-hidden="true" /> {t}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-8 max-w-[30rem] border-l-2 border-secondary pl-4 text-sm leading-relaxed text-white/70">
                    Contenu conçu avec SF FORMATION, organisme de formation à l'hygiène alimentaire certifié Qualiopi.
                  </p>
                </div>
              )}
              <div id={ANCRE_QUESTIONNAIRE} className={enCours ? "scroll-mt-28" : "min-w-0 scroll-mt-28 lg:col-span-7"}>
                <div className="rounded-[2rem] border border-white/80 bg-white/95 p-5 shadow-[0_40px_80px_-40px_hsl(225_50%_10%/0.7)] sm:p-8">
                  {enCours ? (
                    <p className="mb-6 font-heading text-lg font-bold text-foreground">{p.titreQuestionnaire}</p>
                  ) : (
                    <h2 className="mb-6 font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground sm:text-[1.7rem]">
                      {p.titreQuestionnaire} : choisissez votre métier
                    </h2>
                  )}
                  <QuestionnaireGenerateur g={p.g} recapitulatif={p.recapitulatif} libelleBouton={p.libelleBouton}
                    libelleEnvoi={p.libelleEnvoi} onEnCours={setEnCours} onGenere={setResultat} />
                </div>
              </div>
            </div>
          </section>
        )}

        {!enCours && !resultat && (
          <>
            {p.children}
            <FaqSection items={p.faq} title={p.titreFaq} />
            <AutresGenerateurs actuel={p.g.id} titre="Les autres documents gratuits" />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
